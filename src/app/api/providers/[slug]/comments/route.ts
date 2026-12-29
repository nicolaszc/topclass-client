import { NextRequest, NextResponse } from 'next/server'
import { resolveApiBaseUrl } from '@/lib/api'

interface RouteContext {
  params: Promise<{
    slug: string
  }>
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const { slug } = await context.params
  const baseUrl = await resolveApiBaseUrl()
  const targetUrl = `${baseUrl}/wp-json/mp/v1/providers/${encodeURIComponent(slug)}/comments`

  try {
    const upstream = await fetch(targetUrl, {
      cache: 'no-store',
    })
    const body = await upstream.text()
    return new NextResponse(body, {
      status: upstream.status,
      headers: {
        'content-type': upstream.headers.get('content-type') || 'application/json',
        'cache-control': 'public, max-age=30, stale-while-revalidate=60',
      },
    })
  } catch (error) {
    console.error(`Comments GET proxy failed for ${targetUrl}:`, error)
    return NextResponse.json(
      { message: 'No se pudieron cargar los comentarios.' },
      { status: 502 }
    )
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { slug } = await context.params
  const baseUrl = await resolveApiBaseUrl()
  const targetUrl = `${baseUrl}/wp-json/mp/v1/providers/${encodeURIComponent(slug)}/comments`

  const forwardHeaders: Record<string, string> = {
    'content-type': 'application/json',
  }
  const forwardedFor = req.headers.get('x-forwarded-for')
  if (forwardedFor) {
    forwardHeaders['x-forwarded-for'] = forwardedFor
  }

  try {
    const rawBody = await req.text()
    const upstream = await fetch(targetUrl, {
      method: 'POST',
      headers: forwardHeaders,
      body: rawBody,
      cache: 'no-store',
    })
    const responseBody = await upstream.text()
    return new NextResponse(responseBody, {
      status: upstream.status,
      headers: {
        'content-type': upstream.headers.get('content-type') || 'application/json',
      },
    })
  } catch (error) {
    console.error(`Comments POST proxy failed for ${targetUrl}:`, error)
    return NextResponse.json(
      { message: 'No se pudo enviar tu comentario. Intenta nuevamente.' },
      { status: 502 }
    )
  }
}
