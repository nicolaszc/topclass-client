import { NextRequest, NextResponse } from 'next/server'
import { wpCommerceFetch } from '@/lib/commerce'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      token?: string
      decision?: string
    }
    const ip =
      (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      ''

    const result = await wpCommerceFetch('/campaigns/optin/respond', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: typeof body.token === 'string' ? body.token.trim() : '',
        decision: typeof body.decision === 'string' ? body.decision.trim() : '',
        ip,
      }),
    })

    return NextResponse.json(result.data ?? { message: 'No se pudo registrar tu respuesta.' }, {
      status: result.status || (result.ok ? 200 : 400),
    })
  } catch (error) {
    console.error('[api/campaigns/optin/respond] error:', error)
    return NextResponse.json(
      { message: 'No se pudo registrar tu respuesta.' },
      { status: 500 }
    )
  }
}
