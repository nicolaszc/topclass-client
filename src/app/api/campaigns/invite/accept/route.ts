import { NextRequest, NextResponse } from 'next/server'
import { wpCommerceFetch } from '@/lib/commerce'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      token?: string
      password?: string
      accepted?: boolean
    }
    const ip =
      (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      ''

    const result = await wpCommerceFetch('/campaigns/invite/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: typeof body.token === 'string' ? body.token.trim() : '',
        password: typeof body.password === 'string' ? body.password : '',
        accepted: Boolean(body.accepted),
        ip,
      }),
    })

    return NextResponse.json(result.data ?? { message: 'No se pudo activar el perfil.' }, {
      status: result.status || (result.ok ? 200 : 400),
    })
  } catch (error) {
    console.error('[api/campaigns/invite/accept] error:', error)
    return NextResponse.json(
      { message: 'No se pudo completar la activación.' },
      { status: 500 }
    )
  }
}
