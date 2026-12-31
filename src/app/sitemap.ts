import type { MetadataRoute } from 'next'
import {
  fetchProvidersSummary,
  fetchSiteConfig,
  isSlugHidden,
  resolveSiteOrigin,
} from '@/lib/api'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [origin, siteConfig, providers] = await Promise.all([
    resolveSiteOrigin(),
    fetchSiteConfig(),
    fetchProvidersSummary(),
  ])

  const hiddenSlugs = siteConfig.visibility.hiddenSlugs
  const visible = hiddenSlugs.length
    ? providers.filter((p) => !isSlugHidden(p.slug, hiddenSlugs))
    : providers

  const now = new Date()

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${origin}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
  ]

  for (const p of visible) {
    if (!p.slug) continue
    entries.push({
      url: `${origin}/modelo/${encodeURIComponent(p.slug)}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    })
  }

  return entries
}
