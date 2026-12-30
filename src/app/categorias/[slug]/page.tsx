import { notFound } from 'next/navigation'
import ProvidersGrid from '@/components/showcase/ProvidersGrid'
import { fetchProvidersSummary, fetchSiteConfig, isSlugHidden } from '@/lib/api'

interface Props {
  params: Promise<{
    slug: string
  }>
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
