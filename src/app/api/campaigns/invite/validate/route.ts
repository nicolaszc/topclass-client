import { NextRequest, NextResponse } from 'next/server'
import { wpCommerceFetch } from '@/lib/commerce'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as { token?: string }
    const token = typeof body.token === 'string' ? body.token.trim() : ''

    const result = await wpCommerceFetch('/campaigns/invite/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })

    return NextResponse.json(result.data ?? { message: 'Token inválido.' }, {
      status: result.status || (result.ok ? 200 : 400),
    })
  } catch (error) {
    console.error('[api/campaigns/invite/validate] error:', error)
    return NextResponse.json(
      { message: 'No se pudo validar el enlace de activación.' },
      { status: 500 }
    )
  }
}
