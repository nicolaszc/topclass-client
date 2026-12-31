import { NextRequest, NextResponse } from 'next/server'
import { setSessionCookie } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'
import type { AuthUser } from '@/interfaces/auth'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      orderId?: number | string
      orderKey?: string
      token?: string
    }

    const result = await wpCommerceFetch<{
      user?: AuthUser
      needsPasswordSetup?: boolean
      contentProductIds?: number[]
      message?: string
    }>('/auth/claim-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: Number(body.orderId || 0),
        orderKey: typeof body.orderKey === 'string' ? body.orderKey.trim() : '',
        token: typeof body.token === 'string' ? body.token.trim() : '',
      }),
    })

    if (!result.ok || !result.data?.user) {
      return NextResponse.json(
        result.data ?? { message: 'No se pudo activar tu acceso.' },
        { status: result.status || 403 }
      )
    }

    const user = result.data.user
    const res = NextResponse.json(
      {
        user,
        needsPasswordSetup: true,
        contentProductIds: result.data.contentProductIds ?? [],
      },
      { status: 200 }
    )
    setSessionCookie(
      res,
      { uid: user.id, email: user.email, needsPasswordSetup: true },
      req.nextUrl.hostname
    )
    return res
  } catch (error) {
    console.error('[api/auth/claim-order] error:', error)
    return NextResponse.json({ message: 'No se pudo activar tu cuenta.' }, { status: 500 })
  }
}
