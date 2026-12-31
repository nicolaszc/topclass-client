import { NextRequest, NextResponse } from 'next/server'
import { applyCloudFrontCookies, authorizeProductStream } from '@/lib/stream'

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

  const { width, height } = auth.stream
  const videoUrl = `/api/stream/${id}/video`
  const audioUrl = `/api/stream/${id}/audio`

  const manifest = [
    '#EXTM3U',
    '#EXT-X-VERSION:6',
    '#EXT-X-INDEPENDENT-SEGMENTS',
    `#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="main",NAME="main",DEFAULT=YES,AUTOSELECT=YES,LANGUAGE="es",CHANNELS="2",URI="${audioUrl}"`,
    `#EXT-X-STREAM-INF:BANDWIDTH=2000000,AVERAGE-BANDWIDTH=1350000,VIDEO-RANGE=SDR,CODECS="avc1.64001f,mp4a.40.2",RESOLUTION=${width}x${height},FRAME-RATE=30.000,AUDIO="main"`,
    videoUrl,
  ].join('\n')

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
