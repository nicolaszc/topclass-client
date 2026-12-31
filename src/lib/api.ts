import { headers } from 'next/headers'
import type { Provider } from '@/interfaces/provider'
import type { ProviderMediaPayload } from '@/interfaces/media'
import type { ProviderCommentsPayload } from '@/interfaces/comment'
import type { HeroBannersPayload, MoodsPayload } from '@/interfaces/home'
import { DEFAULT_SITE_CONFIG, mergeSiteConfig, type SiteConfig } from '@/lib/theme'

const DEFAULT_REVALIDATE_SECONDS = 60
const SITE_CONFIG_REVALIDATE_SECONDS = 300
const API_FETCH_TIMEOUT_MS = 4500

export async function resolveSiteOrigin(): Promise<string> {
  try {
    const hdrs = await headers()
    const host = (hdrs.get('x-forwarded-host') || hdrs.get('host') || '').split(',')[0].trim()
    const proto = (hdrs.get('x-forwarded-proto') || 'https').split(',')[0].trim()
    if (host) {
      return `${proto}://${host}`
    }
  } catch {
    // Fallback outside request context
  }
  return 'https://dev.topclassclub.com'
}

export async function resolveApiBaseUrl(): Promise<string> {
  let host = ''
  try {
    const hdrs = await headers()
    host = (hdrs.get('x-forwarded-host') || hdrs.get('host') || '').toLowerCase()
  } catch {
    host = ''
  }

  const cleanHost = host.split(':')[0]

  if (cleanHost.startsWith('trans.')) {
    return (process.env.API_URL_TRANS || 'https://api-trans.topclassclub.com').replace(/\/+$/, '')
  }

  if (cleanHost.startsWith('girls.')) {
    return (process.env.API_URL_GIRLS || 'https://api-girls.topclassclub.com').replace(/\/+$/, '')
  }

  return (
    process.env.API_URL_DEV ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    'https://api-dev.topclassclub.com'
  ).replace(/\/+$/, '')
}

export function toCardProvider(p: Provider): Provider {
  const card: Provider = {
    id: p.id,
    slug: p.slug,
    name: p.name,
    title: p.title,
    location: p.location,
    phone: p.phone,
    availability: p.availability,
    services: Array.isArray(p.services) ? p.services : [],
    priceFrom: p.priceFrom,
    salePrice: typeof p.salePrice === 'number' && p.salePrice > 0 ? p.salePrice : null,
    hasOffer: Boolean(
      p.hasOffer ||
        (typeof p.salePrice === 'number' &&
          p.salePrice > 0 &&
          (!p.priceFrom || p.salePrice < p.priceFrom))
    ),
    onlinePayment: Boolean(p.onlinePayment),
    image: p.image ?? null,
    categories: Array.isArray(p.categories) ? p.categories : [],
    featured: p.featured,
    rank: p.rank,
    description: '',
  }

  if (typeof p.lat === 'number' && typeof p.lng === 'number') {
    card.lat = p.lat
    card.lng = p.lng
  }

  return card
}

export async function fetchProvidersSummary(): Promise<Provider[]> {
  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/providers?view=card`

  try {
    const res = await fetch(url, {
      next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      console.error(`fetchProvidersSummary failed (${res.status}) for ${url}`)
      return []
    }
    const data: unknown = await res.json()
    if (!Array.isArray(data)) {
      return []
    }
    return (data as Provider[]).map(toCardProvider)
  } catch (error) {
    console.error(`fetchProvidersSummary error for ${url}:`, error)
    return []
  }
}

export async function fetchProviders(): Promise<Provider[]> {
  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/providers`

  try {
    const res = await fetch(url, {
      next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      console.error(`fetchProviders failed (${res.status}) for ${url}`)
      return []
    }
    const data: unknown = await res.json()
    return Array.isArray(data) ? (data as Provider[]) : []
  } catch (error) {
    console.error(`fetchProviders error for ${url}:`, error)
    return []
  }
}

export async function fetchProviderBySlug(slug: string): Promise<Provider | null> {
  const cleanSlug = slug.trim()
  if (!cleanSlug) return null

  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/providers/${encodeURIComponent(cleanSlug)}`

  try {
    const res = await fetch(url, {
      next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      if (res.status !== 404) {
        console.error(`fetchProviderBySlug failed (${res.status}) for ${url}`)
      }
      return null
    }
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as Provider) : null
  } catch (error) {
    console.error(`fetchProviderBySlug error for ${url}:`, error)
    return null
  }
}

export async function fetchProviderMediaBySlug(slug: string): Promise<ProviderMediaPayload | null> {
  const cleanSlug = slug.trim()
  if (!cleanSlug) return null

  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/providers-media/${encodeURIComponent(cleanSlug)}`

  try {
    const res = await fetch(url, {
      next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      if (res.status !== 404) {
        console.error(`fetchProviderMediaBySlug failed (${res.status}) for ${url}`)
      }
      return null
    }
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as ProviderMediaPayload) : null
  } catch (error) {
    console.error(`fetchProviderMediaBySlug error for ${url}:`, error)
    return null
  }
}

export async function fetchProviderCommentsBySlug(
  slug: string
): Promise<ProviderCommentsPayload | null> {
  const cleanSlug = slug.trim()
  if (!cleanSlug) return null

  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/providers/${encodeURIComponent(cleanSlug)}/comments`

  try {
    const res = await fetch(url, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      if (res.status !== 404) {
        console.error(`fetchProviderCommentsBySlug failed (${res.status}) for ${url}`)
      }
      return null
    }
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as ProviderCommentsPayload) : null
  } catch (error) {
    console.error(`fetchProviderCommentsBySlug error for ${url}:`, error)
    return null
  }
}

export async function fetchMoods(): Promise<MoodsPayload | null> {
  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/moods`

  try {
    const res = await fetch(url, {
      next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      if (res.status !== 404) {
        console.error(`fetchMoods failed (${res.status}) for ${url}`)
      }
      return null
    }
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as MoodsPayload) : null
  } catch (error) {
    console.error(`fetchMoods error for ${url}:`, error)
    return null
  }
}

export async function fetchHeroBanners(): Promise<HeroBannersPayload | null> {
  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/hero-banners`

  try {
    const res = await fetch(url, {
      next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      if (res.status !== 404) {
        console.error(`fetchHeroBanners failed (${res.status}) for ${url}`)
      }
      return null
    }
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as HeroBannersPayload) : null
  } catch (error) {
    console.error(`fetchHeroBanners error for ${url}:`, error)
    return null
  }
}

export function isSlugHidden(slug: string | undefined | null, hiddenSlugs: string[]): boolean {
  if (!slug || !hiddenSlugs.length) return false
  const normalized = slug.trim().toLowerCase()
  return hiddenSlugs.some((hidden) => hidden.trim().toLowerCase() === normalized)
}

export async function fetchSiteConfig(): Promise<SiteConfig> {
  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/site-config`

  try {
    const res = await fetch(url, {
      next: { revalidate: SITE_CONFIG_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) {
      return DEFAULT_SITE_CONFIG
    }
    const data: unknown = await res.json()
    return mergeSiteConfig(data)
  } catch {
    return DEFAULT_SITE_CONFIG
  }
}
