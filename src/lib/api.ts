import { headers } from 'next/headers'
import type { Provider } from '@/interfaces/provider'
import type { ProviderMediaPayload } from '@/interfaces/media'
import type { ProviderCommentsPayload } from '@/interfaces/comment'
import type { HeroBannersPayload, MoodsPayload } from '@/interfaces/home'
import type { CampaignLandingContent } from '@/interfaces/landing'
import { DEFAULT_SITE_CONFIG, mergeSiteConfig, type SiteConfig } from '@/lib/theme'

const DEFAULT_REVALIDATE_SECONDS = 60
const SITE_CONFIG_REVALIDATE_SECONDS = 300
const API_FETCH_TIMEOUT_MS = 4500

export interface FailoverResult<T> {
  data: T | null
  usedFailover: boolean
}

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

export function resolveSnapshotBaseUrl(apiBaseUrl: string, override?: string): string {
  const raw =
    process.env.STATIC_SNAPSHOT_BASE_URL ||
    (override && override.trim() !== '' ? override.trim() : '') ||
    `${apiBaseUrl}/wp-content/uploads/mp-snapshots`
  return raw.replace(/\/+$/, '')
}

async function fetchJsonWithFailover<T>(
  liveUrl: string,
  staticUrl: string,
  revalidateSeconds: number,
  options?: { forceStatic?: boolean; treat404AsEmpty?: boolean }
): Promise<FailoverResult<T>> {
  const forceStatic = Boolean(options?.forceStatic || process.env.FORCE_STATIC_SNAPSHOTS === 'true')

  const tryFetch = async (url: string): Promise<{ ok: boolean; status: number; data: T | null }> => {
    try {
      const res = await fetch(url, {
        next: { revalidate: revalidateSeconds },
        signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
      })
      if (!res.ok) {
        return { ok: false, status: res.status, data: null }
      }
      const data = (await res.json()) as T
      return { ok: true, status: res.status, data }
    } catch {
      return { ok: false, status: 0, data: null }
    }
  }

  if (forceStatic) {
    const snap = await tryFetch(staticUrl)
    if (snap.ok && snap.data !== null) {
      return { data: snap.data, usedFailover: false }
    }
    const liveFallback = await tryFetch(liveUrl)
    return {
      data: liveFallback.ok ? liveFallback.data : null,
      usedFailover: false,
    }
  }

  const live = await tryFetch(liveUrl)
  if (live.ok && live.data !== null) {
    return { data: live.data, usedFailover: false }
  }

  if (options?.treat404AsEmpty && live.status === 404) {
    return { data: null, usedFailover: false }
  }

  // Automatic failover on network error, timeout, or 5xx/non-404 outage
  if (live.status === 0 || live.status >= 500) {
    const snap = await tryFetch(staticUrl)
    if (snap.ok && snap.data !== null) {
      console.warn(`[failover] serving static snapshot ${staticUrl} after ${liveUrl} (${live.status})`)
      return { data: snap.data, usedFailover: true }
    }
    return { data: null, usedFailover: true }
  }

  return { data: null, usedFailover: false }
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
    relatedPriority: Boolean(p.relatedPriority),
    rank: p.rank,
    description: '',
  }

  if (typeof p.lat === 'number' && typeof p.lng === 'number') {
    card.lat = p.lat
    card.lng = p.lng
  }

  return card
}

export async function fetchProvidersSummaryWithMeta(): Promise<FailoverResult<Provider[]>> {
  const baseUrl = await resolveApiBaseUrl()
  const snapBase = resolveSnapshotBaseUrl(baseUrl)
  const res = await fetchJsonWithFailover<unknown>(
    `${baseUrl}/wp-json/mp/v1/providers?view=card`,
    `${snapBase}/providers-card.json`,
    DEFAULT_REVALIDATE_SECONDS
  )
  if (!Array.isArray(res.data)) {
    return { data: [], usedFailover: res.usedFailover }
  }
  return {
    data: (res.data as Provider[]).map(toCardProvider),
    usedFailover: res.usedFailover,
  }
}

export async function fetchProvidersSummary(): Promise<Provider[]> {
  const res = await fetchProvidersSummaryWithMeta()
  return res.data ?? []
}

export async function fetchProviders(): Promise<Provider[]> {
  const baseUrl = await resolveApiBaseUrl()
  const snapBase = resolveSnapshotBaseUrl(baseUrl)
  const res = await fetchJsonWithFailover<unknown>(
    `${baseUrl}/wp-json/mp/v1/providers`,
    `${snapBase}/providers-card.json`,
    DEFAULT_REVALIDATE_SECONDS
  )
  return Array.isArray(res.data) ? (res.data as Provider[]) : []
}

export async function fetchProviderBySlug(slug: string): Promise<Provider | null> {
  const cleanSlug = slug.trim()
  if (!cleanSlug) return null

  const baseUrl = await resolveApiBaseUrl()
  const snapBase = resolveSnapshotBaseUrl(baseUrl)
  const res = await fetchJsonWithFailover<unknown>(
    `${baseUrl}/wp-json/mp/v1/providers/${encodeURIComponent(cleanSlug)}`,
    `${snapBase}/providers/${encodeURIComponent(cleanSlug)}.json`,
    DEFAULT_REVALIDATE_SECONDS,
    { treat404AsEmpty: true }
  )
  return res.data && typeof res.data === 'object' ? (res.data as Provider) : null
}

export async function fetchProviderMediaBySlug(slug: string): Promise<ProviderMediaPayload | null> {
  const cleanSlug = slug.trim()
  if (!cleanSlug) return null

  const baseUrl = await resolveApiBaseUrl()
  const snapBase = resolveSnapshotBaseUrl(baseUrl)
  const res = await fetchJsonWithFailover<unknown>(
    `${baseUrl}/wp-json/mp/v1/providers-media/${encodeURIComponent(cleanSlug)}`,
    `${snapBase}/providers-media/${encodeURIComponent(cleanSlug)}.json`,
    DEFAULT_REVALIDATE_SECONDS,
    { treat404AsEmpty: true }
  )
  return res.data && typeof res.data === 'object' ? (res.data as ProviderMediaPayload) : null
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
  const snapBase = resolveSnapshotBaseUrl(baseUrl)
  const res = await fetchJsonWithFailover<unknown>(
    `${baseUrl}/wp-json/mp/v1/moods`,
    `${snapBase}/moods.json`,
    DEFAULT_REVALIDATE_SECONDS,
    { treat404AsEmpty: true }
  )
  return res.data && typeof res.data === 'object' ? (res.data as MoodsPayload) : null
}

export async function fetchHeroBanners(): Promise<HeroBannersPayload | null> {
  const baseUrl = await resolveApiBaseUrl()
  const snapBase = resolveSnapshotBaseUrl(baseUrl)
  const res = await fetchJsonWithFailover<unknown>(
    `${baseUrl}/wp-json/mp/v1/hero-banners`,
    `${snapBase}/hero-banners.json`,
    DEFAULT_REVALIDATE_SECONDS,
    { treat404AsEmpty: true }
  )
  return res.data && typeof res.data === 'object' ? (res.data as HeroBannersPayload) : null
}

export function isSlugHidden(slug: string | undefined | null, hiddenSlugs: string[]): boolean {
  if (!slug || !hiddenSlugs.length) return false
  const normalized = slug.trim().toLowerCase()
  return hiddenSlugs.some((hidden) => hidden.trim().toLowerCase() === normalized)
}

export async function fetchSiteConfig(): Promise<SiteConfig> {
  const baseUrl = await resolveApiBaseUrl()
  const snapBase = resolveSnapshotBaseUrl(baseUrl)
  const res = await fetchJsonWithFailover<unknown>(
    `${baseUrl}/wp-json/mp/v1/site-config`,
    `${snapBase}/site-config.json`,
    SITE_CONFIG_REVALIDATE_SECONDS
  )

  const merged = res.data ? mergeSiteConfig(res.data) : DEFAULT_SITE_CONFIG
  if (res.usedFailover) {
    return {
      ...merged,
      failover: {
        ...merged.failover,
        active: true,
        commerceDisabled: true,
      },
    }
  }
  return merged
}

export async function fetchCampaignLanding(): Promise<CampaignLandingContent | null> {
  const baseUrl = await resolveApiBaseUrl()
  const url = `${baseUrl}/wp-json/mp/v1/campaigns/landing`

  try {
    const res = await fetch(url, {
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      return null
    }
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as CampaignLandingContent) : null
  } catch {
    return null
  }
}
