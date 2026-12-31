import { NextRequest, NextResponse } from 'next/server'
import { getServerSession, setSessionCookie } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'

export async function POST(req: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ message: 'Debes iniciar sesión.' }, { status: 401 })
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      currentPassword?: string
      newPassword?: string
    }

    const result = await wpCommerceFetch<{ ok?: boolean; message?: string }>('/auth/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: session.uid,
        currentPassword: typeof body.currentPassword === 'string' ? body.currentPassword : '',
        newPassword: typeof body.newPassword === 'string' ? body.newPassword : '',
        fromOnboarding: Boolean(session.needsPasswordSetup),
      }),
    })

    if (!result.ok) {
      return NextResponse.json(
        result.data ?? { message: 'No se pudo actualizar tu contraseña.' },
        { status: result.status }
      )
    }

    const res = NextResponse.json({ ok: true }, { status: 200 })
    setSessionCookie(
      res,
      { uid: session.uid, email: session.email, needsPasswordSetup: false },
      req.nextUrl.hostname
    )
    return res
  } catch (error) {
    console.error('[api/auth/password] error:', error)
    return NextResponse.json({ message: 'No se pudo actualizar tu contraseña.' }, { status: 500 })
  }
}
