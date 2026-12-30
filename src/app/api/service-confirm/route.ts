import { NextRequest, NextResponse } from 'next/server'
import { resolveApiBaseUrl } from '@/lib/api'

export async function GET(req: NextRequest) {
  const order = req.nextUrl.searchParams.get('order') || ''
  const role = req.nextUrl.searchParams.get('role') || 'customer'
  const token = req.nextUrl.searchParams.get('token') || ''

  if (!order || !token) {
    return NextResponse.json(
      { message: 'Enlace de confirmación incompleto.' },
      { status: 400 }
    )
  }

  try {
    const baseUrl = await resolveApiBaseUrl()
    const url = `${baseUrl}/wp-json/mp/v1/service-confirm?order=${encodeURIComponent(order)}&role=${encodeURIComponent(role)}&token=${encodeURIComponent(token)}`

    const res = await fetch(url, { cache: 'no-store' })
    const data = await res.json().catch(() => ({}))
    return NextResponse.json(data, { status: res.status })
  } catch (error) {
    console.error('[api/service-confirm GET] error:', error)
    return NextResponse.json(
      { message: 'No se pudo cargar la información del servicio.' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const baseUrl = await resolveApiBaseUrl()
    const url = `${baseUrl}/wp-json/mp/v1/service-confirm`
    const contentType = req.headers.get('content-type') || ''

    let res: Response
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()
      res = await fetch(url, {
        method: 'POST',
        body: formData,
        cache: 'no-store',
      })
    } else {
      const body = await req.json().catch(() => ({}))
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        cache: 'no-store',
      })
    }

    const data = await res.json().catch(() => ({}))
    return NextResponse.json(data, { status: res.status })
  } catch (error) {
    console.error('[api/service-confirm POST] error:', error)
    return NextResponse.json(
      { message: 'No se pudo registrar tu confirmación.' },
      { status: 500 }
    )
  }
}
