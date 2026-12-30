import { NextResponse } from 'next/server'
import { wpCommerceFetch } from '@/lib/commerce'

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as { email?: string } | null
    const email = typeof body?.email === 'string' ? body.email.trim() : ''

    if (!email || !email.includes('@')) {
      return NextResponse.json({ pending: [] }, { status: 200 })
    }

    const result = await wpCommerceFetch('/checkout/pending-confirmations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    if (!result.ok) {
      return NextResponse.json({ pending: [] }, { status: 200 })
    }

    return NextResponse.json(result.data, { status: 200 })
  } catch (error) {
    console.error('[api/checkout/pending] error:', error)
    return NextResponse.json({ pending: [] }, { status: 200 })
  }
}
