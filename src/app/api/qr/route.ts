import { NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'

export const runtime = 'nodejs'

function resolveOrigin(req: NextRequest): string {
  const proto = req.headers.get('x-forwarded-proto') || 'https'
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'dev.topclassclub.com'
  const cleanHost = host.split(',')[0].trim()
  const cleanProto = proto.split(',')[0].trim()
  return `${cleanProto}://${cleanHost}`
}

function sanitizeRelativePath(raw: string | null): string {
  if (!raw) return '/'
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return '/'
  }
  return trimmed.slice(0, 512)
}

export async function GET(req: NextRequest) {
  const origin = resolveOrigin(req)
  const relPath = sanitizeRelativePath(req.nextUrl.searchParams.get('path'))
  const targetUrl = `${origin}${relPath}`

  try {
    const pngBuffer = await QRCode.toBuffer(targetUrl, {
      type: 'png',
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#041926',
        light: '#ffffff',
      },
    })

    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      },
    })
  } catch (err) {
    console.error('QR generation failed:', err)
    return new NextResponse('QR generation failed', { status: 500 })
  }
}
