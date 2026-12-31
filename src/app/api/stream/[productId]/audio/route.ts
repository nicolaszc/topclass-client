import { NextRequest, NextResponse } from 'next/server'
import {
  applyCloudFrontCookies,
  authorizeProductStream,
  buildCmafMediaPlaylist,
} from '@/lib/stream'

interface RouteParams {
  params: Promise<{ productId: string }>
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { productId } = await params
  const id = Number(productId)
  if (!Number.isFinite(id) || id < 1) {
    return new NextResponse('Invalid product ID', { status: 400 })
  }

  const auth = await authorizeProductStream(id)
  if (!auth.ok || !auth.stream) {
    return new NextResponse(auth.message || 'Forbidden', { status: auth.status || 403 })
  }

  const manifest = buildCmafMediaPlaylist(
    auth.stream.hlsBaseUrl,
    auth.stream.durationSec,
    auth.stream.segmentDuration,
    'audio'
  )

  const res = new NextResponse(manifest, {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.apple.mpegurl; charset=UTF-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })

  applyCloudFrontCookies(res, auth.cookies, req.nextUrl.hostname)
  return res
}
