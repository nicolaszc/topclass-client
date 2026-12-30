import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProvidersGrid from '@/components/showcase/ProvidersGrid'
import { fetchProvidersSummary, fetchSiteConfig, isSlugHidden } from '@/lib/api'

interface Props {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const normalizedSlug = slug.trim().toLowerCase()
  const siteConfig = await fetchSiteConfig()
  const category = siteConfig.categories.find(
    (c) => c.slug.toLowerCase() === normalizedSlug
  )

  if (!category) {
    return { title: 'Categoría no encontrada – TopClass' }
  }

  const title = `${category.label} – ${siteConfig.branding.brandText} ${siteConfig.branding.subBrandText}`.trim()
  const description = `Explora perfiles en la categoría ${category.label}.`
  const ogImageUrl = `/api/og?type=category&slug=${encodeURIComponent(category.slug)}`

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      locale: 'es_CL',
      url: `/categorias/${category.slug}`,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params
  const normalizedSlug = slug.trim().toLowerCase()

  const [siteConfig, providersRaw] = await Promise.all([
    fetchSiteConfig(),
    fetchProvidersSummary(),
  ])

  const category = siteConfig.categories.find(
    (c) => c.slug.toLowerCase() === normalizedSlug
  )

  if (!category) {
    notFound()
  }

  const hiddenSlugs = siteConfig.visibility.hiddenSlugs
  const filteredProviders = providersRaw.filter(
    (p) =>
      !isSlugHidden(p.slug, hiddenSlugs) &&
      (p.categories ?? []).some((c) => c.toLowerCase() === normalizedSlug)
  )

  return (
    <section className="relative z-1" data-grid-sentinel>
      <ProvidersGrid
        key={normalizedSlug}
        providers={filteredProviders}
        title={category.label}
        showAll={true}
      />
    </section>
  )
}
