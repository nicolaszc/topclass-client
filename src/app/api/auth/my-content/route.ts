import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ message: 'Debes iniciar sesión.' }, { status: 401 })
  }

  try {
    const result = await wpCommerceFetch('/auth/my-content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: session.uid }),
    })
    return NextResponse.json(result.data ?? { items: [] }, { status: result.status })
  } catch (error) {
    console.error('[api/auth/my-content] error:', error)
    return NextResponse.json({ items: [] }, { status: 500 })
  }
}
