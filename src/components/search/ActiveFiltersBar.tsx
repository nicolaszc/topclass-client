'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faRotateLeft, faXmark } from '@fortawesome/free-solid-svg-icons'
import { useSearch } from '@/context/SearchContext'
import { formatPrice } from '@/lib/utils'

interface Props {
  resultCount: number
  navigateOnChange?: boolean
}

export default function ActiveFiltersBar({
  resultCount,
  navigateOnChange = true,
}: Props) {
  const {
    filters,
    facets,
    hasActiveFilters,
    setQuery,
    toggleCategory,
    toggleLocation,
    setPriceRange,
    resetFilters,
  } = useSearch()

  if (!hasActiveFilters) return null

  const labelForCategory = (slug: string) =>
    facets.categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase())?.label ?? slug

  const hasMinPrice =
    typeof filters.minPrice === 'number' && filters.minPrice > facets.priceBounds.min
  const hasMaxPrice =
    typeof filters.maxPrice === 'number' &&
    facets.priceBounds.max > 0 &&
    filters.maxPrice < facets.priceBounds.max

  return (
    <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-3 rounded-md bg-(--brand-glass-bg) glass-blur px-4 py-3 text-xs text-white">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-white/80">
          {resultCount} {resultCount === 1 ? 'resultado' : 'resultados'}
        </span>

        {filters.q && (
          <button
            type="button"
            onClick={() => setQuery('', { navigate: navigateOnChange })}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 hover:bg-white/25 transition cursor-pointer"
          >
            <span>&ldquo;{filters.q}&rdquo;</span>
            <FontAwesomeIcon icon={faXmark} className="text-[10px] opacity-80" />
          </button>
        )}

        {filters.categories.map((slug) => (
          <button
            key={slug}
            type="button"
            onClick={() => toggleCategory(slug, { navigate: navigateOnChange })}
            className="inline-flex items-center gap-1.5 rounded-full bg-(--brand-accent)/85 px-3 py-1 font-medium text-(--brand-bg-dark) dark:text-white hover:bg-(--brand-accent) transition cursor-pointer"
          >
            <span>{labelForCategory(slug)}</span>
            <FontAwesomeIcon icon={faXmark} className="text-[10px]" />
          </button>
        ))}

        {filters.locations.map((loc) => (
          <button
            key={loc}
            type="button"
            onClick={() => toggleLocation(loc, { navigate: navigateOnChange })}
            className="inline-flex items-center gap-1.5 rounded-full bg-(--brand-cta)/85 px-3 py-1 font-medium text-white hover:bg-(--brand-cta) transition cursor-pointer"
          >
            <span>{loc}</span>
            <FontAwesomeIcon icon={faXmark} className="text-[10px]" />
          </button>
        ))}

        {(hasMinPrice || hasMaxPrice) && (
          <button
            type="button"
            onClick={() => setPriceRange(null, null, { navigate: navigateOnChange })}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 hover:bg-white/25 transition cursor-pointer"
          >
            <span>
              ${formatPrice(filters.minPrice ?? facets.priceBounds.min)} – $
              {formatPrice(filters.maxPrice ?? facets.priceBounds.max)}
            </span>
            <FontAwesomeIcon icon={faXmark} className="text-[10px] opacity-80" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => resetFilters({ navigate: navigateOnChange })}
        className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-white/90 hover:bg-white/20 transition cursor-pointer"
      >
        <FontAwesomeIcon icon={faRotateLeft} className="text-[10px]" />
        <span>Limpiar búsqueda</span>
      </button>
    </div>
  )
}
