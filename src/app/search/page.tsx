import SearchResultsView from '@/components/search/SearchResultsView'
import { parseFiltersFromSearchParams } from '@/lib/searchFilters'

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>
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
