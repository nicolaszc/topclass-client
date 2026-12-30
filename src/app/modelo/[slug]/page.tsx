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
} from '@/lib/api'

interface Props {
  params: Promise<{
    slug: string
  }>
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [siteConfig, provider] = await Promise.all([
    fetchSiteConfig(),
    fetchProviderBySlug(slug),
  ])

  if (isSlugHidden(slug, siteConfig.visibility.hiddenSlugs) || !provider) {
    return { title: 'Perfil no encontrado – TopClass' }
  }

  const plainDesc = stripHtml(provider.description || '').slice(0, 160)

  return {
    title: `${provider.name} – TopClass`,
    description: plainDesc || `Conoce a ${provider.name} en ${provider.location}.`,
  }
}

export default async function ProviderPage({ params }: Props) {
  const { slug } = await params
  const siteConfig = await fetchSiteConfig()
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
  const relatedProviders = [...featured, ...nonFeatured].slice(0, 6)

  const media = mediaPayload?.media ?? { public: [], private: [] }

  return (
    <ProviderProfile
      provider={provider}
      media={media}
      relatedProviders={relatedProviders}
      initialComments={initialComments}
    />
  )
}
