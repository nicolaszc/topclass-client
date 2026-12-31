import crypto from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { wpCommerceFetch } from '@/lib/commerce'

interface MpPaymentData {
  id?: number | string
  status?: string
  status_detail?: string
  transaction_amount?: number
  payment_method_id?: string
  external_reference?: string
  metadata?: {
    order_id?: number | string
  }
}

function verifyMercadoPagoSignature(
  req: NextRequest,
  dataId: string,
  secret: string
): boolean {
  const xSignature = req.headers.get('x-signature') || ''
  const xRequestId = req.headers.get('x-request-id') || ''

  if (!xSignature || !dataId) return false

  let ts = ''
  let v1 = ''
  for (const part of xSignature.split(',')) {
    const [key, value] = part.split('=').map((s) => s.trim())
    if (key === 'ts' && value) ts = value
    if (key === 'v1' && value) v1 = value
  }

  if (!ts || !v1) return false

  const signedId = (req.nextUrl.searchParams.get('data.id') || dataId || '').trim().toLowerCase()
  const parts: string[] = []
  if (signedId) parts.push(`id:${signedId}`)
  if (xRequestId) parts.push(`request-id:${xRequestId}`)
  if (ts) parts.push(`ts:${ts}`)
  const manifest = `${parts.join(';')};`
  const hmac = crypto.createHmac('sha256', secret).update(manifest).digest('hex')

  const expectedBuf = Buffer.from(hmac, 'hex')
  const receivedBuf = Buffer.from(v1, 'hex')
  if (expectedBuf.length !== receivedBuf.length) return false

  return crypto.timingSafeEqual(expectedBuf, receivedBuf)
}

export async function GET() {
  return NextResponse.json({ ok: true })
}

export async function POST(req: NextRequest) {
  try {
    const mpToken = (process.env.MP_ACCESS_TOKEN || '').trim()
    if (!mpToken) {
      console.error('[api/mercadopago/webhook] Missing MP_ACCESS_TOKEN')
      return NextResponse.json({ error: 'MP_ACCESS_TOKEN missing' }, { status: 503 })
    }

    const body = (await req.json().catch(() => ({}))) as {
      type?: string
      topic?: string
      action?: string
      data?: { id?: string | number }
      id?: string | number
    }

    const queryType = req.nextUrl.searchParams.get('type') || req.nextUrl.searchParams.get('topic') || ''
    const queryId =
      req.nextUrl.searchParams.get('data.id') || req.nextUrl.searchParams.get('id') || ''

    const eventType = String(body.type || body.topic || queryType || '').toLowerCase()
    const rawPaymentId = body.data?.id ?? body.id ?? queryId
    const paymentId = rawPaymentId ? String(rawPaymentId).trim() : ''

    if (eventType !== 'payment' || !paymentId) {
      return NextResponse.json({ received: true, ignored: true }, { status: 200 })
    }

    console.log('[api/mercadopago/webhook] Received payment notification:', {
      paymentId,
      eventType,
      hasSignature: Boolean(req.headers.get('x-signature')),
    })

    const webhookSecret = (process.env.MP_WEBHOOK_SECRET || '').trim()
    const hasSignature = Boolean(req.headers.get('x-signature'))
    const isDevOrSandbox =
      mpToken.startsWith('TEST-') ||
      req.nextUrl.hostname.startsWith('dev.') ||
      req.nextUrl.hostname === 'localhost'
    if (webhookSecret && hasSignature && !verifyMercadoPagoSignature(req, paymentId, webhookSecret)) {
      const diag = {
        paymentId,
        host: req.nextUrl.hostname,
        hasRequestId: Boolean(req.headers.get('x-request-id')),
        hasQueryDataId: Boolean(req.nextUrl.searchParams.get('data.id')),
      }
      if (isDevOrSandbox) {
        console.warn(
          '[api/mercadopago/webhook] Dev/sandbox signature mismatch, continuing with direct MP API verification:',
          diag
        )
      } else {
        console.warn('[api/mercadopago/webhook] Invalid signature:', diag)
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
      }
    }

    const mpRes = await fetch(
      `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: {
          Authorization: `Bearer ${mpToken}`,
        },
        cache: 'no-store',
      }
    )

    if (!mpRes.ok) {
      console.error('[api/mercadopago/webhook] Failed fetching payment:', paymentId, mpRes.status)
      return NextResponse.json({ error: 'Failed to fetch payment' }, { status: 502 })
    }

    const payment = (await mpRes.json()) as MpPaymentData
    const orderId = Number(payment.metadata?.order_id || payment.external_reference || 0)

    if (payment.status !== 'approved' || !Number.isFinite(orderId) || orderId < 1) {
      return NextResponse.json(
        { received: true, status: payment.status || 'unknown', orderId },
        { status: 200 }
      )
    }

    const wpResult = await wpCommerceFetch('/checkout/confirm-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId,
        paymentId: String(payment.id ?? paymentId),
        status: payment.status,
        amount: payment.transaction_amount ?? 0,
        paymentMethod: payment.payment_method_id || 'mercadopago',
        rawStatusDetail: payment.status_detail || '',
      }),
    })

    if (!wpResult.ok) {
      console.error('[api/mercadopago/webhook] WP confirm failed:', wpResult.status, wpResult.data)
      return NextResponse.json({ error: 'WP confirm failed' }, { status: 502 })
    }

    console.log('[api/mercadopago/webhook] Order confirmed in WP:', {
      orderId,
      paymentId: String(payment.id ?? paymentId),
    })

    return NextResponse.json({ received: true, confirmed: true, orderId }, { status: 200 })
  } catch (error) {
    console.error('[api/mercadopago/webhook] error:', error)
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 })
  }
}
