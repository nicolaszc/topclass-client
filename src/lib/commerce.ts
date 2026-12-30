import { resolveApiBaseUrl } from '@/lib/api'

export interface WpCommerceResult<T = unknown> {
  ok: boolean
  status: number
  data: T
}

/**
 * Server-to-server helper for WordPress `tc-commerce` REST endpoints.
 * Automatically injects `X-MP-Commerce-Secret` from environment variables.
 */
export async function wpCommerceFetch<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<WpCommerceResult<T>> {
  const baseUrl = await resolveApiBaseUrl()
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const url = `${baseUrl}/wp-json/mp/v1${cleanPath}`
  const secret = (process.env.MP_COMMERCE_SECRET || '').trim()

  const headers = new Headers(init.headers)
  if (secret) {
    headers.set('X-MP-Commerce-Secret', secret)
  }

  const res = await fetch(url, {
    ...init,
    headers,
    cache: 'no-store',
  })

  let data: unknown = null
  const text = await res.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  return {
    ok: res.ok,
    status: res.status,
    data: data as T,
  }
}
