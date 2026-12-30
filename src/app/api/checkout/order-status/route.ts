import { NextRequest, NextResponse } from 'next/server'
import { wpCommerceFetch } from '@/lib/commerce'

export async function GET(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get('order') || ''
  const orderKey = req.nextUrl.searchParams.get('key') || ''

  if (!orderId || !orderKey) {
    return NextResponse.json({ message: 'Faltan parámetros de orden.' }, { status: 400 })
  }

  try {
    const result = await wpCommerceFetch(
      `/checkout/order-status?order_id=${encodeURIComponent(orderId)}&order_key=${encodeURIComponent(orderKey)}`,
      { method: 'GET' }
    )

    return NextResponse.json(result.data ?? {}, { status: result.status })
  } catch (error) {
    console.error('[api/checkout/order-status] error:', error)
    return NextResponse.json(
      { message: 'No se pudo consultar el estado de la orden.' },
      { status: 500 }
    )
  }
}
