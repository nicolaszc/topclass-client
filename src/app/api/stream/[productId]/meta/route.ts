import { NextRequest, NextResponse } from 'next/server'
import {
  applyCloudFrontCookies,
  authorizeProductStream,
  VIDEO_PASS_COOKIE_NAME,
} from '@/lib/stream'

interface RouteParams {
  params: Promise<{ productId: string }>
}

function buildPublicMetaResponse(
  auth: Awaited<ReturnType<typeof authorizeProductStream>>,
  hostname: string
) {
  if (!auth.ok || !auth.stream) {
    return NextResponse.json(
      { authorized: false, message: auth.message || 'No tienes acceso a este contenido.' },
      { status: auth.status || 403 }
    )
  }

  const { hlsBaseUrl: _omitBase, ...publicMeta } = auth.stream
  void _omitBase

  const res = NextResponse.json(
    {
      authorized: true,
      role: auth.role,
      meta: publicMeta,
      masterUrl: `/api/stream/${publicMeta.productId}/master`,
      captionsUrl: `/api/stream/${publicMeta.productId}/captions`,
    },
    { status: 200 }
  )
  res.headers.set('Cache-Control', 'no-store')
  applyCloudFrontCookies(res, auth.cookies, hostname)
  return res
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { productId } = await params
  const id = Number(productId)
  if (!Number.isFinite(id) || id < 1) {
    return NextResponse.json({ authorized: false, message: 'ID inválido.' }, { status: 400 })
  }

  const auth = await authorizeProductStream(id)
  return buildPublicMetaResponse(auth, req.nextUrl.hostname)
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const { productId } = await params
  const id = Number(productId)
  if (!Number.isFinite(id) || id < 1) {
    return NextResponse.json({ authorized: false, message: 'ID inválido.' }, { status: 400 })
  }

  const body = (await req.json().catch(() => ({}))) as { password?: string }
  const password = typeof body.password === 'string' ? body.password.trim() : ''

  const auth = await authorizeProductStream(id, password)
  const res = buildPublicMetaResponse(auth, req.nextUrl.hostname)

  if (auth.ok && password) {
    const isLocal =
      req.nextUrl.hostname === 'localhost' || req.nextUrl.hostname.startsWith('127.')
    res.cookies.set(VIDEO_PASS_COOKIE_NAME, password, {
      httpOnly: true,
      secure: !isLocal,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 2,
    })
  }

  return res
}
