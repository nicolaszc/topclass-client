import { NextResponse } from 'next/server'
import { resolveSiteOrigin } from '@/lib/api'
import { wpCommerceFetch } from '@/lib/commerce'
import type { CreateOrderResponse } from '@/interfaces/commerce'

interface IncomingCheckoutItem {
  kind: 'service' | 'content'
  productId?: number | null
  variationId?: number | null
  providerId?: number | null
  optionId?: string | null
}

interface IncomingCheckoutBody {
  email?: string
  firstName?: string
  lastName?: string
  phone?: string
  items?: IncomingCheckoutItem[]
}

interface MpPreferenceResponse {
  id?: string
  init_point?: string
  sandbox_init_point?: string
  message?: string
  error?: string
}

export async function POST(req: Request) {
  try {
    const mpToken = (process.env.MP_ACCESS_TOKEN || '').trim()
    if (!mpToken) {
      return NextResponse.json(
        {
          code: 'mp_not_configured',
          message:
            'Mercado Pago aún no está configurado en este entorno (falta MP_ACCESS_TOKEN).',
        },
        { status: 503 }
      )
    }

    const body = (await req.json().catch(() => null)) as IncomingCheckoutBody | null
    if (!body) {
      return NextResponse.json({ message: 'Solicitud inválida.' }, { status: 400 })
    }

    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : ''
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const items = Array.isArray(body.items) ? body.items : []

    if (!email || !firstName || items.length === 0) {
      return NextResponse.json(
        { message: 'Completa tu correo, nombre y asegúrate de tener productos en el carrito.' },
        { status: 400 }
      )
    }

    const origin = await resolveSiteOrigin()

    // 1. Create pending WooCommerce order with server-authoritative prices.
    const orderResult = await wpCommerceFetch<
      CreateOrderResponse & { code?: string; message?: string; pending?: unknown[] }
    >('/checkout/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        firstName,
        lastName,
        phone,
        items: items.map((item) => ({
          kind: item.kind,
          productId: item.productId ?? undefined,
          variationId: item.variationId ?? undefined,
          providerId: item.providerId ?? undefined,
          optionId: item.optionId ?? undefined,
        })),
        originUrl: origin,
      }),
    })

    if (!orderResult.ok) {
      return NextResponse.json(orderResult.data ?? { message: 'No se pudo crear la orden.' }, {
        status: orderResult.status,
      })
    }

    const order = orderResult.data
    const isLocalhost =
      origin.startsWith('http://localhost') || origin.startsWith('http://127.')

    // 2. Build Mercado Pago Checkout Pro preference using ONLY WP-validated prices.
    const preferencePayload: Record<string, unknown> = {
      items: order.items.map((item) => ({
        id: String(item.variationId || item.productId),
        title: item.title,
        quantity: 1,
        unit_price: Number(item.unitPrice),
        currency_id: 'CLP',
      })),
      payer: {
        email: order.customer.email,
        name: order.customer.name || firstName,
      },
      external_reference: String(order.orderId),
      metadata: {
        order_id: order.orderId,
        site_origin: origin,
      },
      back_urls: {
        success: `${origin}/gracias?order=${order.orderId}&key=${encodeURIComponent(order.orderKey)}`,
        pending: `${origin}/pendiente?order=${order.orderId}&key=${encodeURIComponent(order.orderKey)}`,
        failure: `${origin}/error?order=${order.orderId}`,
      },
      notification_url: `${origin}/api/mercadopago/webhook?source_news=webhooks`,
    }

    if (!isLocalhost) {
      preferencePayload.auto_return = 'approved'
    }

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mpToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(preferencePayload),
    })

    const mpData = (await mpRes.json().catch(() => ({}))) as MpPreferenceResponse

    if (!mpRes.ok || (!mpData.init_point && !mpData.sandbox_init_point)) {
      console.error('[api/mercadopago/create-preference] MP error:', mpRes.status, mpData)
      return NextResponse.json(
        {
          message:
            mpData.message || 'No se pudo iniciar la pasarela de pago en Mercado Pago.',
        },
        { status: 502 }
      )
    }

    return NextResponse.json(
      {
        orderId: order.orderId,
        initPoint: mpData.init_point || mpData.sandbox_init_point,
        sandboxInitPoint: mpData.sandbox_init_point || mpData.init_point,
        isSandbox: mpToken.startsWith('TEST-'),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[api/mercadopago/create-preference] error:', error)
    return NextResponse.json(
      { message: 'Ocurrió un error al preparar el pago.' },
      { status: 500 }
    )
  }
}
