import { NextRequest, NextResponse } from 'next/server'
import { setSessionCookie } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'
import type { AuthUser } from '@/interfaces/auth'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string
      password?: string
      firstName?: string
      lastName?: string
    }

    const result = await wpCommerceFetch<{ user?: AuthUser; message?: string }>('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: typeof body.email === 'string' ? body.email.trim() : '',
        password: typeof body.password === 'string' ? body.password : '',
        firstName: typeof body.firstName === 'string' ? body.firstName.trim() : '',
        lastName: typeof body.lastName === 'string' ? body.lastName.trim() : '',
      }),
    })

    if (!result.ok || !result.data?.user) {
      return NextResponse.json(
        result.data ?? { message: 'No se pudo crear tu cuenta.' },
        { status: result.status || 400 }
      )
    }

    const user = result.data.user
    const res = NextResponse.json({ user, needsPasswordSetup: false }, { status: 201 })
    setSessionCookie(
      res,
      { uid: user.id, email: user.email, needsPasswordSetup: false },
      req.nextUrl.hostname
    )
    return res
  } catch (error) {
    console.error('[api/auth/register] error:', error)
    return NextResponse.json({ message: 'No se pudo registrar tu cuenta.' }, { status: 500 })
  }
}
