import { NextRequest, NextResponse } from 'next/server'
import { authorizeProductStream, buildDynamicVtt } from '@/lib/stream'

interface RouteParams {
  params: Promise<{ productId: string }>
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { productId } = await params
  const id = Number(productId)
  if (!Number.isFinite(id) || id < 1) {
    return new NextResponse('Invalid product ID', { status: 400 })
  }

  const auth = await authorizeProductStream(id)
  if (!auth.ok || !auth.stream) {
    return new NextResponse(auth.message || 'Forbidden', { status: auth.status || 403 })
  }

  const vtt = buildDynamicVtt(
    auth.stream.durationSec,
    auth.stream.introCaption,
    auth.stream.outroCaption
  )

  return new NextResponse(vtt, {
    status: 200,
    headers: {
      'Content-Type': 'text/vtt; charset=UTF-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })
}
