'use client'

import { useEffect, useMemo, useRef } from 'react'
import { cn } from '@/lib/utils'
import type { ProvidersSearchHandle } from '@/components/search/ProvidersSearch'
import { useUI } from '@/context/UIContext'
import { useSearch } from '@/context/SearchContext'
import { formatActiveSearchContext } from '@/lib/searchFilters'
import ProviderCategories from '@/components/showcase/ProviderCategories'
import PriceRangeSlider from '@/components/search/PriceRangeSlider'
import SectionTitle from '@/components/ui/SectionTitle'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faRotateLeft, faXmark } from '@fortawesome/free-solid-svg-icons'

interface Props {
  className?: string
}

export default function AdvancedSearch({ className }: Props) {
  const { state, actions } = useUI()
  const {
    facets,
    filters,
    filteredProviders,
    hasFacetFilters,
    clearQuery,
    toggleLocation,
    setPriceRange,
    clearFacets,
  } = useSearch()
  const searchRef = useRef<ProvidersSearchHandle>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const activeSearchContext = useMemo(
    () => formatActiveSearchContext(filters.q, facets),
    [filters.q, facets]
  )
  const hasActiveQuery = Boolean(activeSearchContext)

  useEffect(() => {
    if (state.isMobile) return
    const el = panelRef.current
    if (!el) return

    const measure = () => {
      const next = Math.round(el.getBoundingClientRect().height)
      actions.setAdvancedSearchHeight((prev) => (prev === next ? prev : next))
    }

    measure()
    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure)
      observer.observe(el)
    }
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      actions.setAdvancedSearchHeight(0)
    }
  }, [state.isMobile, actions, facets.categories.length, facets.locations.length, hasActiveQuery])

  // Solo desktop
  if (state.isMobile) return null

  const open = state.advancedSearchOpen

  return (
    <div
      id="advanced-search"
      className={cn(
        'fixed bottom-0 inset-x-0 max-w-full overflow-x-clip overflow-y-visible pb-[env(safe-area-inset-bottom)] z-60',
        'transition-all duration-500 ease-out',
        open
          ? 'translate-y-0 opacity-100 via-d'
          : 'translate-y-full opacity-0 pointer-events-none',
        className
      )}
    >
      <div ref={panelRef} className="relative bg-(--brand-glass-bg) glass-blur mt-6.5 py-10">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            actions.requestMobileSearch('close')
            searchRef.current?.clear()
          }}
          className="flex items-center justify-center absolute z-60 w-9 h-13 -top-6.5 inset-e-0 cursor-pointer"
          aria-label="Cerrar filtros"
        >
          <div className="btn-close rounded-full w-6.5! h-6.5! overflow-hidden relative">
            <span className="glass-blur absolute top-0 left-0 w-6.5! h-3.25! bg-(--brand-glass-bg)"></span>
            <span className="flex items-center relative z-2 justify-center w-6.5! h-6.5!">
              <FontAwesomeIcon icon={faXmark} className="w-3.25! h-3.25!" />
            </span>
          </div>
        </button>

        <section className="advanced-search relative z-1 mx-auto max-w-7xl px-6">
          {activeSearchContext && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15 text-sm text-white">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-white/70">Término en búsqueda:</span>
                <span className="font-medium text-white truncate">
                  {activeSearchContext.full}
                </span>
              </div>
              <button
                type="button"
                onClick={() => clearQuery({ navigate: true })}
                aria-label="Borrar término de búsqueda"
                className="inline-flex items-center gap-1.5 rounded-full bg-(--brand-glass-active-bg) hover:bg-(--brand-glass-hover-bg) px-3 py-1 text-xs text-white transition cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="text-[10px]" />
                <span>Borrar búsqueda</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
            {/* Categorías (desde WP Admin) */}
            <div className="md:col-span-4 flex flex-col items-start">
              <SectionTitle title="Categorías" className="text-white mb-4!" />
              <ProviderCategories mode="filter" navigateOnChange={true} />
            </div>

            {/* Ubicaciones (solo las que están en uso) */}
            <div className="md:col-span-4 flex flex-col items-start">
              <SectionTitle title="Ubicaciones" className="text-white mb-4!" />
              {facets.locations.length === 0 ? (
                <p className="text-xs text-white/60">Sin ubicaciones activas.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 w-full">
                  {facets.locations.map((loc) => {
                    const isActive = filters.locations.some(
                      (l) => l.toLowerCase() === loc.toLowerCase()
                    )
                    return (
                      <button
                        key={loc}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => toggleLocation(loc, { navigate: true })}
                        className={cn(
                          'w-full px-2.5 py-1.5 rounded-full text-xs text-center truncate transition cursor-pointer',
                          isActive
                            ? 'bg-(--brand-cta) text-white font-medium ring-2 ring-white shadow-md'
                            : 'bg-(--brand-cta)/75 hover:bg-(--brand-cta) text-white font-light'
                        )}
                      >
                        {loc}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Precio (rango dinámico en uso) */}
            <div className="md:col-span-4 flex flex-col items-start">
              <SectionTitle title="Precio" className="text-white mb-4!" />
              <PriceRangeSlider
                minBound={facets.priceBounds.min}
                maxBound={facets.priceBounds.max}
                minValue={filters.minPrice}
                maxValue={filters.maxPrice}
                onChange={(min, max) =>
                  setPriceRange(min, max, { navigate: true })
                }
              />

              <div className="mt-4 flex w-full items-center justify-between gap-3 text-xs text-white/85">
                <span>
                  <strong className="text-white">{filteredProviders.length}</strong>{' '}
                  {filteredProviders.length === 1 ? 'modelo coincide' : 'modelos coinciden'}
                </span>

                {hasFacetFilters && (
                  <button
                    type="button"
                    onClick={() => clearFacets({ navigate: true })}
                    className="inline-flex items-center gap-1.5 rounded-full bg-(--brand-glass-active-bg) hover:bg-(--brand-glass-hover-bg) px-3 py-1.5 text-white transition cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faRotateLeft} className="text-[10px]" />
                    <span>Limpiar filtros</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
