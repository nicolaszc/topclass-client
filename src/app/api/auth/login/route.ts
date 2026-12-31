import { NextRequest, NextResponse } from 'next/server'
import { setSessionCookie } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'
import type { AuthUser } from '@/interfaces/auth'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string
      password?: string
    }

    const result = await wpCommerceFetch<{
      user?: AuthUser
      wpSsoUrl?: string | null
      message?: string
    }>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: typeof body.email === 'string' ? body.email.trim() : '',
        password: typeof body.password === 'string' ? body.password : '',
      }),
    })

    if (!result.ok || !result.data?.user) {
      if (result.status >= 500) {
        return NextResponse.json(
          {
            message:
              'Error interno del servidor de autenticación (HTTP 500). Revisa wp-config.php o el log de PHP.',
          },
          { status: result.status }
        )
      }
      return NextResponse.json(
        result.data ?? { message: 'Correo o contraseña incorrectos.' },
        { status: result.status || 401 }
      )
    }

    const user = result.data.user
    const res = NextResponse.json(
      {
        user,
        wpSsoUrl: result.data.wpSsoUrl ?? null,
        needsPasswordSetup: false,
      },
      { status: 200 }
    )
    setSessionCookie(
      res,
      { uid: user.id, email: user.email, needsPasswordSetup: false },
      req.nextUrl.hostname
    )
    return res
  } catch (error) {
    console.error('[api/auth/login] error:', error)
    return NextResponse.json({ message: 'No se pudo iniciar sesión.' }, { status: 500 })
  }
}
