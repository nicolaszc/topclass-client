import { NextResponse } from 'next/server'
import { clearSessionCookie, getServerSession } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'
import type { AuthUser } from '@/interfaces/auth'

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ user: null, needsPasswordSetup: false }, { status: 200 })
  }

  try {
    const result = await wpCommerceFetch<{ user: AuthUser }>('/auth/me', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: session.uid }),
    })

    if (!result.ok || !result.data?.user) {
      const res = NextResponse.json({ user: null, needsPasswordSetup: false }, { status: 200 })
      clearSessionCookie(res)
      return res
    }

    return NextResponse.json(
      {
        user: result.data.user,
        needsPasswordSetup: Boolean(session.needsPasswordSetup),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[api/auth/me] error:', error)
    return NextResponse.json({ user: null, needsPasswordSetup: false }, { status: 200 })
  }
}
