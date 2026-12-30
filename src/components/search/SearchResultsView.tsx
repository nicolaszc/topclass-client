'use client'

import { useEffect, useMemo } from 'react'
import ProvidersGrid from '@/components/showcase/ProvidersGrid'
import { useSearch } from '@/context/SearchContext'
import type { SearchFilters } from '@/lib/searchFilters'

interface Props {
  initialFilters: SearchFilters
  hasUrlParams: boolean
}

export default function SearchResultsView({
  initialFilters,
  hasUrlParams,
}: Props) {
  const {
    filteredProviders,
    hasActiveFilters,
    applyFiltersFromUrl,
    filters,
  } = useSearch()

  const urlKey = useMemo(
    () => JSON.stringify(initialFilters),
    [initialFilters]
  )

  useEffect(() => {
    if (hasUrlParams) {
      applyFiltersFromUrl(initialFilters)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlKey, hasUrlParams, applyFiltersFromUrl])

  const heading = hasActiveFilters
    ? filters.q
      ? `Resultados para "${filters.q}"`
      : 'Resultados filtrados'
    : 'Todas las modelos'

  return (
    <section className="relative z-1" data-grid-sentinel>
      <ProvidersGrid
        providers={filteredProviders}
        title={heading}
        showActiveFiltersBar={true}
        showAll={true}
      />
    </section>
  )
}
