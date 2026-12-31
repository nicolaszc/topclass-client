import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'

export async function POST(req: Request) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ message: 'Debes iniciar sesión.' }, { status: 401 })
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      firstName?: string
      lastName?: string
      phone?: string
    }

    const result = await wpCommerceFetch('/auth/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: session.uid,
        firstName: typeof body.firstName === 'string' ? body.firstName.trim() : '',
        lastName: typeof body.lastName === 'string' ? body.lastName.trim() : '',
        phone: typeof body.phone === 'string' ? body.phone.trim() : '',
      }),
    })

    return NextResponse.json(result.data ?? {}, { status: result.status })
  } catch (error) {
    console.error('[api/auth/profile] error:', error)
    return NextResponse.json({ message: 'No se pudo actualizar tu perfil.' }, { status: 500 })
  }
}
