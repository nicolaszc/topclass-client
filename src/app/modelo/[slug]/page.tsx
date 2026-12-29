import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProviderProfile from '@/components/providers/ProviderProfile'
import {
  fetchProviderBySlug,
  fetchProviderCommentsBySlug,
  fetchProviderMediaBySlug,
  fetchProvidersSummary,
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
  const provider = await fetchProviderBySlug(slug)

  if (!provider) {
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

  const [provider, mediaPayload, summaryProviders, initialComments] = await Promise.all([
    fetchProviderBySlug(slug),
    fetchProviderMediaBySlug(slug),
    fetchProvidersSummary(),
    fetchProviderCommentsBySlug(slug),
  ])

  if (!provider) {
    notFound()
  }

  const others = summaryProviders.filter((p) => p.id !== provider.id)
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
