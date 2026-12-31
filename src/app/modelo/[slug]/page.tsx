import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProviderProfile from '@/components/profile/ProviderProfile'
import {
  fetchMoods,
  fetchProviderBySlug,
  fetchProviderCommentsBySlug,
  fetchProviderMediaBySlug,
  fetchProvidersSummary,
  fetchSiteConfig,
  isSlugHidden,
  resolveSiteOrigin,
} from '@/lib/api'
import { selectRelatedProviders } from '@/lib/relatedProviders'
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

  const [provider, mediaPayload, summaryProviders, initialComments, moodsRaw] = await Promise.all([
    fetchProviderBySlug(slug),
    fetchProviderMediaBySlug(slug),
    fetchProvidersSummary(),
    fetchProviderCommentsBySlug(slug),
    fetchMoods(),
  ])

  if (!provider || isSlugHidden(provider.slug, hiddenSlugs)) {
    notFound()
  }

  const others = summaryProviders.filter(
    (p) => p.id !== provider.id && !isSlugHidden(p.slug, hiddenSlugs)
  )
  const relatedProviders = selectRelatedProviders(provider, others, 7)

  const visibleMoodEntries = (moodsRaw?.providers ?? []).filter(
    (m) => !isSlugHidden(m.slug, hiddenSlugs) && Array.isArray(m.items) && m.items.length > 0
  )
  const moodIndex = visibleMoodEntries.findIndex(
    (m) => m.providerId === provider.id || m.slug === provider.slug
  )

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
        moodEntries={visibleMoodEntries}
        providerMoodIndex={moodIndex >= 0 ? moodIndex : null}
        moodImageDurationSec={moodsRaw?.imageDurationSec ?? 7}
        moodVideoMaxDurationSec={moodsRaw?.videoMaxDurationSec ?? 15}
      />
    </>
  )
}
