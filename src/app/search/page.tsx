import type { Metadata } from 'next'
import SearchResultsView from '@/components/search/SearchResultsView'
import { parseFiltersFromSearchParams } from '@/lib/searchFilters'

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams
  const initialFilters = parseFiltersFromSearchParams(params)
  const ogParams = new URLSearchParams({ type: 'search' })
  if (initialFilters.q) ogParams.set('q', initialFilters.q)
  if (initialFilters.categories.length) ogParams.set('cat', initialFilters.categories.join(','))
  if (initialFilters.locations.length) ogParams.set('loc', initialFilters.locations.join(','))
  if (initialFilters.minPrice) ogParams.set('minPrice', String(initialFilters.minPrice))
  if (initialFilters.maxPrice) ogParams.set('maxPrice', String(initialFilters.maxPrice))

  const title = initialFilters.q
    ? `Resultados para "${initialFilters.q}" – TopClass`
    : 'Búsqueda – TopClass'
  const description = 'Explora perfiles filtrados por categoría, ubicación y precio en TopClassClub.'
  const ogImageUrl = `/api/og?${ogParams.toString()}`

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      locale: 'es_CL',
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

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams
  const initialFilters = parseFiltersFromSearchParams(params)
  const hasUrlParams = Boolean(
    params.q || params.cat || params.loc || params.minPrice || params.maxPrice
  )

  return (
    <SearchResultsView
      initialFilters={initialFilters}
      hasUrlParams={hasUrlParams}
    />
  )
}
