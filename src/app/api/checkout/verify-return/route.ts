import { NextResponse } from 'next/server'
import { wpCommerceFetch } from '@/lib/commerce'
import type { OrderStatusPayload } from '@/interfaces/commerce'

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

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      orderId?: string | number
      orderKey?: string
      paymentId?: string | number
    } | null

    const orderId = body?.orderId !== undefined ? String(body.orderId).trim() : ''
    const orderKey = typeof body?.orderKey === 'string' ? body.orderKey.trim() : ''
    const paymentId = body?.paymentId !== undefined ? String(body.paymentId).trim() : ''

    if (!orderId || !orderKey || !paymentId) {
      return NextResponse.json(
        { message: 'Faltan parámetros para verificar el pago.' },
        { status: 400 }
      )
    }

    const mpToken = (process.env.MP_ACCESS_TOKEN || '').trim()
    if (!mpToken) {
      return NextResponse.json(
        { message: 'Mercado Pago no está configurado (falta MP_ACCESS_TOKEN).' },
        { status: 503 }
      )
    }

    // Step A: Verify order key and current status in WooCommerce first.
    const statusPath = `/checkout/order-status?order_id=${encodeURIComponent(orderId)}&order_key=${encodeURIComponent(orderKey)}`
    const statusRes = await wpCommerceFetch<OrderStatusPayload>(statusPath, {
      method: 'GET',
    })

    if (!statusRes.ok) {
      return NextResponse.json(statusRes.data ?? { message: 'Orden no encontrada.' }, {
        status: statusRes.status,
      })
    }

    if (statusRes.data?.isPaid) {
      return NextResponse.json(statusRes.data, { status: 200 })
    }

    // Step B: Fetch authoritative payment directly from Mercado Pago.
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
      console.warn('[api/checkout/verify-return] MP fetch failed:', paymentId, mpRes.status)
      return NextResponse.json(statusRes.data, { status: 200 })
    }

    const payment = (await mpRes.json()) as MpPaymentData
    const paymentOrderId = Number(
      payment.metadata?.order_id || payment.external_reference || 0
    )

    // Step C: Strictly confirm payment status and order ownership.
    if (payment.status !== 'approved' || paymentOrderId !== Number(orderId)) {
      console.log('[api/checkout/verify-return] Payment not approved or order mismatch:', {
        paymentId,
        status: payment.status,
        paymentOrderId,
        expectedOrderId: Number(orderId),
      })
      return NextResponse.json(statusRes.data, { status: 200 })
    }

    // Step D: Idempotent confirmation in WooCommerce (marks completed + triggers emails).
    const confirmRes = await wpCommerceFetch('/checkout/confirm-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: Number(orderId),
        paymentId: String(payment.id ?? paymentId),
        status: payment.status,
        amount: payment.transaction_amount ?? 0,
        paymentMethod: payment.payment_method_id || 'mercadopago',
        rawStatusDetail: payment.status_detail || '',
      }),
    })

    if (!confirmRes.ok) {
      console.error(
        '[api/checkout/verify-return] WP confirm-payment failed:',
        confirmRes.status,
        confirmRes.data
      )
      return NextResponse.json(statusRes.data, { status: 200 })
    }

    // Step E: Re-fetch updated order status (now completed + customerConfirmUrl for services).
    const updatedRes = await wpCommerceFetch<OrderStatusPayload>(statusPath, {
      method: 'GET',
    })

    return NextResponse.json(
      updatedRes.ok ? updatedRes.data : statusRes.data,
      { status: 200 }
    )
  } catch (error) {
    console.error('[api/checkout/verify-return] error:', error)
    return NextResponse.json(
      { message: 'No se pudo verificar el retorno del pago.' },
      { status: 500 }
    )
  }
}
