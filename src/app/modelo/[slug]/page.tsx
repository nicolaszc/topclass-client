import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProviderProfile from '@/components/profile/ProviderProfile'
import {
  fetchProviderBySlug,
  fetchProviderCommentsBySlug,
  fetchProviderMediaBySlug,
  fetchProvidersSummary,
  fetchSiteConfig,
  isSlugHidden,
  resolveSiteOrigin,
} from '@/lib/api'
import { buildProfileJsonLd, buildProfileMetadata } from '@/lib/seo'

interface Props {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [origin, siteConfig, provider] = await Promise.all([
    resolveSiteOrigin(),
    fetchSiteConfig(),
    fetchProviderBySlug(slug),
  ])

  if (isSlugHidden(slug, siteConfig.visibility.hiddenSlugs) || !provider) {
    return {
      title: 'Perfil no encontrado',
      robots: { index: false, follow: false },
    }
  }

  return buildProfileMetadata(origin, siteConfig, provider)
}

export default async function ProviderPage({ params }: Props) {
  const { slug } = await params
  const [origin, siteConfig] = await Promise.all([
    resolveSiteOrigin(),
    fetchSiteConfig(),
  ])
  const hiddenSlugs = siteConfig.visibility.hiddenSlugs

  if (isSlugHidden(slug, hiddenSlugs)) {
    notFound()
  }

  const [provider, mediaPayload, summaryProviders, initialComments] = await Promise.all([
    fetchProviderBySlug(slug),
    fetchProviderMediaBySlug(slug),
    fetchProvidersSummary(),
    fetchProviderCommentsBySlug(slug),
  ])

  if (!provider || isSlugHidden(provider.slug, hiddenSlugs)) {
    notFound()
  }

  const others = summaryProviders.filter(
    (p) => p.id !== provider.id && !isSlugHidden(p.slug, hiddenSlugs)
  )
  const featured = others.filter((p) => p.featured)
  const nonFeatured = others.filter((p) => !p.featured)
  const relatedProviders = [...featured, ...nonFeatured].slice(0, 7)

  const media = mediaPayload?.media ?? { public: [], private: [] }
  const jsonLd = buildProfileJsonLd(origin, siteConfig, provider)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProviderProfile
        provider={provider}
        media={media}
        relatedProviders={relatedProviders}
        initialComments={initialComments}
      />
    </>
  )
}
