// src/components/ui/MobileSearch.tsx
"use client"

import { cn } from "@/lib/utils"
import ProvidersSearch from "@/components/search/ProvidersSearch"
import type { ProvidersSearchHandle } from "@/components/search/ProvidersSearch"
import { useLayoutEffect, useMemo, useRef, useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { useUI } from "@/context/UIContext"
import { useSearch } from "@/context/SearchContext"
import { formatActiveSearchContext } from "@/lib/searchFilters"
import ProviderCategories from "@/components/showcase/ProviderCategories"
import PriceRangeSlider from "@/components/search/PriceRangeSlider"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faXmark,
  faCircleArrowUp,
  faRotateLeft,
  faMagnifyingGlass,
  faSliders,
} from "@fortawesome/free-solid-svg-icons"
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll"

interface Props {
  className?: string
}

export default function MobileSearch({ className }: Props) {
  const pathname = usePathname()
  const { state, actions } = useUI()
  const {
    facets,
    filters,
    filteredProviders,
    hasActiveFilters,
    hasFacetFilters,
    clearQuery,
    toggleLocation,
    setPriceRange,
    clearFacets,
    navigateToSearch,
  } = useSearch()
  const peek = state.mobileSearchPeek
  const open = state.mobileSearchOpen
  const vh = state.vvh ?? state.viewport.height
  const searchRef = useRef<ProvidersSearchHandle>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const searchBgRef = useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = useState(0)
  const [needsTapToFocus, setNeedsTapToFocus] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const activeSearchContext = useMemo(
    () => formatActiveSearchContext(filters.q, facets),
    [filters.q, facets]
  )

  useEffect(() => {
    if (open) {
      const tapFocus = () => setNeedsTapToFocus(true)
      tapFocus()
    } else {
      const closeFilters = () => setFiltersOpen(false)
      closeFilters()
    }
  }, [open])

  useLockBodyScroll(open)

  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return

    const measure = () => setContentHeight(el.offsetHeight)
    measure()

    const ro = new ResizeObserver(measure)
    ro.observe(el)

    return () => ro.disconnect()
  }, [])

  const translateY = useMemo(() => {
    const vh = state.viewport.height

    // Mantengo tu comportamiento para probar tal cual:
    // - open => 50 (ajusta luego si quieres 0)
    // - peek => vh - peekHeight
    if (open) return 72
    if (!peek) return vh

    const peekHeight = contentHeight
    return Math.max(0, vh - peekHeight)
  }, [open, peek, state.viewport.height, contentHeight])

  const handleInputFocus = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.currentTarget !== e.target) return
    if (open && needsTapToFocus) {
      setNeedsTapToFocus(false)
      requestAnimationFrame(() => searchRef.current?.focus())
    }
   
  }

  const handleBackgroundClick = () => {
    // Fondo clickeable:
    // - si open -> cerrar takeover
    // - si peek -> ocultar hint momentáneo
    if (open) {
      actions.requestSearch("close")
      searchRef.current?.clear()
      return
    }
    actions.setMobileSearchPeek(false)
  }

  /* const handleBgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as Node
    if (contentRef.current?.contains(target)) return // tap dentro => no cerrar
    actions.requestMobileSearch("close")
    searchRef.current?.clear?.() // opcional
  } */


  if (!state.isMobile) return null

  return (
    <>
      {state.hintToast && (
        <div className="fixed bottom-5 inset-x-3 z-999">
          <div className="flex items-center gap-2 form-msg-warning glass-blur">
            <span>⚠️</span>
            <span className="text-sm">{state.hintToast}</span>
          </div>
        </div>
      )}

      {/* ProvidersSearch REAL (fixed arriba) */}
      <ProvidersSearch
        ref={searchRef}
        variant="mobile"
        filtersOpen={open && filtersOpen}
        onToggleFilters={() => setFiltersOpen((prev) => !prev)}
        onCloseFilters={() => setFiltersOpen(false)}
        className={cn(
          "px-6 py-4 fixed top-0 z-70 w-full transition-opacity",
          open ? "opacity-100 delay-100 duration-400" : "opacity-0 pointer-events-none delay-0 duration-300"
        )}
      />

      {/* OVERLAY FULLSCREEN (no translate aquí) */}
      <div
        id="search-overlay"
        ref={searchBgRef}     
        className={cn(
          "fixed inset-0 h-full max-h-full min-h-full z-60 pointer-events-none",
          className
        )}
        style={{
          //opacity: open || peek ? 1 : 0,
          // Si quieres evitar que “se pueda clickear” cuando está invisible:
          height: vh ? `${vh}px` : undefined,
        }}
        onPointerDown={(e) => e.preventDefault}
          onClick={(e) => {
            e.preventDefault()
          }}
        >

        {/* Backdrop FULL (siempre parte en 0 visual) */}
        <div className={cn(
          "absolute inset-0 bg-(--brand-glass-bg) glass-blur transition-opacity duration-600 overflow-x-hidden",
          open ? "opacity-100" : "opacity-0 pointer-events-none")}  
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
          }}  
        />

        {/* Mobile Filters Panel inside open takeover (solo cuando se activa el icono de filtros) */}
        {open && filtersOpen && (
          <div
            className="absolute inset-x-0 top-19 bottom-0 z-10 overflow-y-auto px-6 pb-24 pt-4 pointer-events-auto text-white"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              {activeSearchContext && (
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/15 text-xs text-white">
                  <div className="min-w-0 truncate">
                    <span className="text-white/65">Término en búsqueda: </span>
                    <span className="font-medium text-white">
                      {activeSearchContext.full}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => clearQuery({ navigate: true })}
                    aria-label="Borrar término de búsqueda"
                    className="inline-flex items-center gap-1 shrink-0 rounded-full bg-white/12 px-2.5 py-1 text-[11px] text-white hover:bg-white/22 transition cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faXmark} className="text-[10px]" />
                    <span>Borrar</span>
                  </button>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-3">
                  Categorías
                </h3>
                <ProviderCategories
                  mode="filter"
                  navigateOnChange={pathname === "/search"}
                />
              </div>

              {facets.locations.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-3">
                    Ubicaciones
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {facets.locations.map((loc) => {
                      const isActive = filters.locations.some(
                        (l) => l.toLowerCase() === loc.toLowerCase()
                      )
                      return (
                        <button
                          key={loc}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() =>
                            toggleLocation(loc, { navigate: pathname === "/search" })
                          }
                          className={cn(
                            "px-3.5 py-1.5 rounded-full text-xs transition cursor-pointer",
                            isActive
                              ? "bg-(--brand-cta) text-white font-medium ring-2 ring-white shadow-md"
                              : "bg-(--brand-cta)/75 hover:bg-(--brand-cta) text-white font-light"
                          )}
                        >
                          {loc}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-3">
                  Precio
                </h3>
                <PriceRangeSlider
                  minBound={facets.priceBounds.min}
                  maxBound={facets.priceBounds.max}
                  minValue={filters.minPrice}
                  maxValue={filters.maxPrice}
                  onChange={(min, max) =>
                    setPriceRange(min, max, { navigate: pathname === "/search" })
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/15">
                {hasFacetFilters ? (
                  <button
                    type="button"
                    onClick={() => clearFacets({ navigate: true })}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-4 py-2 text-xs text-white cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faRotateLeft} className="text-[10px]" />
                    <span>Limpiar filtros</span>
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (hasActiveFilters) {
                      navigateToSearch()
                    }
                    setFiltersOpen(false)
                    actions.requestSearch("close")
                    searchRef.current?.clear()
                  }}
                  className="cta-bg rounded-full px-5 py-2 text-xs font-medium cursor-pointer"
                >
                  Ver {filteredProviders.length}{' '}
                  {filteredProviders.length === 1 ? 'resultado' : 'resultados'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SHEET (solo esto se traslada) */}
        <div
          className={cn(
            "relative h-full",
            "transition-transform-color duration-500", 
            "pointer-events-auto",
            peek && "bg-(--brand-glass-bg) glass-blur",
            open && "bg-white/0"
          )}
          style={{
            translate: `0 ${translateY}px`,
          }}
          onTransitionEnd={handleInputFocus}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            handleBackgroundClick()
          }}
          >

            {/* X: SOLO en hint (peek) => suppressed */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                actions.setAutoSearchSuppressed(true)
                actions.setMobileSearchPeek(false)
                actions.showHintToast(
                  "Hint de búsqueda suprimido temporalmente. Puedes reactivarlo desde la búsqueda."
                )
                }}
                className={cn(
                  "flex items-center justify-center absolute z-60 w-9 h-13 -top-6.5 end-0",
                  peek ? "opacity-100 delay-100 duration-400" : "opacity-0 delay-100 duration-400 pointer-events-none"         
                )}
                aria-label="Dismiss hint"
              >
              <div className="btn-close rounded-full w-6.5! h-6.5! overflow-hidden relative">
              <span className="glass-blur absolute top-0 left-0 w-6.5! h-3.25! bg-(--brand-glass-bg)"></span>
              <span className="flex items-center justify-center w-6.5! h-6.5!">
                <FontAwesomeIcon icon={faXmark} className="w-3.25! h-3.25!" />
              </span>
            </div>
          </button>

          {/* ProvidersSearch HINT / “input falso” */}
          <div
            ref={contentRef}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}          
            >
            {!open && (
              <button
                className={cn("absolute inset-0 z-50",  
                )}
                onClick={(e) => {
                  e.stopPropagation()
                  actions.requestMobileSearch("open")
                }}
                aria-label="Activar búsqueda"
              />
            )}

            <div
              aria-hidden={!peek}
              className={cn(
              "flex items-center relative w-full max-w-full min-w-0 px-6 py-4 transition-opacity duration-400",
              peek ? "opacity-100 delay-100 duration-400" : "opacity-0 delay-100 duration-400 pointer-events-none"

            )}
            >
              <div className={cn("input relative rounded-r-none search-input flex-1 min-w-0 h-10 text-sm pt-2.5 pb-1.75 pr-8 bg-white/40 dark:bg-white/20 backdrop-blur truncate")}>
                <span className={cn(activeSearchContext ? "text-(--brand-cta) font-medium" : "text-black/60")}>
                  {activeSearchContext ? activeSearchContext.full : "¿Qué modelo buscas?"}
                </span>
                <FontAwesomeIcon icon={faCircleArrowUp} className="absolute right-0 top-1/2 -translate-y-1/2 px-2 text-[20px]"/>
              </div>

              <div className={cn("px-4 py-2 h-10 shrink-0 flex items-center justify-center text-white/75 dark:text-(--brand-cta) bg-(--brand-cta)/75 dark:bg-(--brand-bg-light)/50 rounded-r-full rounded-l-none")}>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </div>

              <div
                className={cn(
                  "relative ms-2.5 flex h-10 w-9 shrink-0 items-center justify-center text-lg",
                  hasFacetFilters
                    ? "text-(--brand-cta)"
                    : "text-(--brand-cta)/75 dark:text-white/80"
                )}
              >
                <FontAwesomeIcon icon={faSliders} />
                {hasFacetFilters && (
                  <span className="absolute top-1.5 right-1 h-2 w-2 rounded-full bg-(--brand-cta)" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}