'use client'

import React, {
  useState,
  useMemo,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useCallback,
  useRef,
} from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import type { Provider } from '@/interfaces/provider'
import type { CategoryFacet } from '@/lib/searchFilters'
import { normalizeSearchText } from '@/lib/searchFilters'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleArrowDown, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'
import { useUI } from '@/context/UIContext'
import { useSearch } from '@/context/SearchContext'

interface Props {
  variant?: 'header' | 'mobile' | 'floating'
  className?: string
  ProvidersSearch?: React.ReactNode
}

type PredictiveSuggestions = {
  categories: CategoryFacet[]
  locations: string[]
  providers: Provider[]
}

export type ProvidersSearchHandle = {
  clear: () => void
  focus: () => void
}

function useIOSBoundaryScrollLock(active: boolean) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!active) return
    const el = ref.current
    if (!el) return

    let startY = 0

    const onTouchStart: EventListener = (e) => {
      const ev = e as TouchEvent
      startY = ev.touches[0]?.clientY ?? 0
    }

    const onTouchMove: EventListener = (e) => {
      const ev = e as TouchEvent
      if (!ev.cancelable) return

      const y = ev.touches[0]?.clientY ?? 0
      const deltaY = y - startY

      const atTop = el.scrollTop <= 0
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1

      if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
        ev.preventDefault()
      }
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })

    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
    }
  }, [active])

  return ref
}

type SuggestionsContentProps = {
  hasResults: boolean
  totalLocations: number
  totalProviders: number
  suggestions: PredictiveSuggestions
  onPickCategory: (slug: string) => void
  onPickLocation: (l: string) => void
  onPickProvider: (slug: string) => void
  onSubmit: () => void
}

const SuggestionsContent = React.memo(function SuggestionsContent({
  hasResults,
  totalLocations,
  totalProviders,
  suggestions,
  onPickCategory,
  onPickLocation,
  onPickProvider,
  onSubmit,
}: SuggestionsContentProps) {
  const { state } = useUI()
  if (!hasResults) return null

  const isMobile = state.isMobile

  return (
    <div
      className={cn(
        'theme-search-shadow md:flex md:justify-center md:py-2 md:px-10',
        isMobile && 'text-white bg-(--brand-cta)/10 backdrop-blur'
      )}
    >
      {/* Categorías */}
      {suggestions.categories.length > 0 && (
        <div
          className={cn(
            'py-4',
            (totalLocations > 0 || totalProviders > 0) &&
              isMobile &&
              'border-b border-white/20'
          )}
        >
          <div className="px-6 py-2 text-xs opacity-75 font-normal">Categorías</div>
          {suggestions.categories.map((cat) => (
            <div
              key={cat.slug}
              onClick={() => onPickCategory(cat.slug)}
              className="px-6 py-2 cursor-pointer md:hover:bg-(--brand-bg-light-deep)/10 md:dark:hover:bg-white/10 flex items-center justify-between gap-4"
            >
              <span>{cat.label}</span>
              <span className="text-[11px] opacity-60">{cat.count}</span>
            </div>
          ))}
        </div>
      )}

      {/* Ubicaciones */}
      {suggestions.locations.length > 0 && (
        <div
          className={cn(
            'py-4',
            totalProviders > 0 && isMobile && 'border-b border-white/20'
          )}
        >
          <div className="px-6 py-2 text-xs opacity-75 font-normal">Ubicaciones</div>
          {suggestions.locations.map((loc) => (
            <div
              key={loc}
              onClick={() => onPickLocation(loc)}
              className="px-6 py-2 cursor-pointer md:hover:bg-(--brand-bg-light-deep)/10 md:dark:hover:bg-white/10"
            >
              {loc}
            </div>
          ))}
        </div>
      )}

      {/* Modelos */}
      {suggestions.providers.length > 0 && (
        <div className="py-4">
          <div className="px-6 py-2 text-xs opacity-75 font-normal">Modelos</div>
          {suggestions.providers.map((p) => (
            <div
              key={p.id}
              onClick={() => onPickProvider(p.slug)}
              className="px-6 py-2 cursor-pointer md:hover:bg-(--brand-bg-light-deep)/10 md:dark:hover:bg-white/10"
            >
              <div className="font-semibold leading-tight">{p.name}</div>
              <div className="text-xs opacity-60 truncate">{p.location}</div>
            </div>
          ))}
        </div>
      )}

      {/* CTA Ver todos */}
      <div className="md:flex md:items-center md:px-6 md:min-w-54">
        <button
          type="button"
          onClick={onSubmit}
          className={cn(
            'w-full text-center uppercase md:px-8 py-2 font-normal cursor-pointer md:w-42 md:rounded-full text-white',
            'bg-(--brand-glass-bg)',
            'hover:bg-white/25'
          )}
        >
          Ver todos
        </button>
      </div>
    </div>
  )
})

const ProvidersSearch = forwardRef<ProvidersSearchHandle, Props>(
  ({ variant = 'header', className }, ref) => {
    const router = useRouter()
    const pathname = usePathname()
    const [term, setTerm] = useState('')
    const [query, setQuery] = useState('')
    const { state, actions } = useUI()
    const {
      providers,
      facets,
      setQuery: applySearchQuery,
      toggleCategory,
      toggleLocation,
    } = useSearch()
    const isMobile = state.isMobile

    const inputRef = useRef<HTMLInputElement>(null)

    const containerStyles = {
      header: 'hidden md:flex justify-center items-center text-sm',
      mobile: 'flex w-full max-w-full min-w-0',
      floating: 'flex w-full items-center',
    }

    useEffect(() => {
      const id = window.setTimeout(() => setQuery(term), 120)
      return () => window.clearTimeout(id)
    }, [term])

    const searchIndex = useMemo(() => {
      return providers.map((p) => ({
        provider: p,
        nameN: normalizeSearchText(p.name),
        titleN: normalizeSearchText(p.title),
        locationN: normalizeSearchText(p.location),
      }))
    }, [providers])

    const suggestions: PredictiveSuggestions = useMemo(() => {
      const EMPTY: PredictiveSuggestions = {
        categories: [],
        locations: [],
        providers: [],
      }

      const q = normalizeSearchText(query)
      if (!q) return EMPTY

      const matchedCategories = facets.categories
        .filter(
          (c) =>
            c.count > 0 &&
            (normalizeSearchText(c.label).includes(q) ||
              normalizeSearchText(c.slug).includes(q))
        )
        .slice(0, 5)

      const matchedLocations = facets.locations
        .filter((loc) => normalizeSearchText(loc).includes(q))
        .slice(0, 5)

      const matchedProviders = searchIndex
        .filter((x) => x.nameN.includes(q) || x.titleN.includes(q))
        .slice(0, 5)
        .map((x) => x.provider)

      return {
        categories: matchedCategories,
        locations: matchedLocations,
        providers: matchedProviders,
      }
    }, [query, facets.categories, facets.locations, searchIndex])

    const totalCategories = suggestions.categories.length
    const totalLocations = suggestions.locations.length
    const totalProviders = suggestions.providers.length
    const totalResults = totalCategories + totalLocations + totalProviders
    const hasResults = totalResults > 0

    const isHeaderVariant = variant === 'header'
    const { setSearchResultsOpen } = actions

    useEffect(() => {
      if (!isHeaderVariant || isMobile) return
      setSearchResultsOpen(hasResults)
    }, [isHeaderVariant, isMobile, hasResults, setSearchResultsOpen])

    useEffect(() => {
      if (!isHeaderVariant) return
      return () => setSearchResultsOpen(false)
    }, [isHeaderVariant, setSearchResultsOpen])

    const clearTerm = useCallback(() => {
      setTerm('')
      setQuery('')
      setSearchResultsOpen(false)
      actions.requestMobileSearch('close')
    }, [actions, setSearchResultsOpen])

    const handleSearch = () => {
      const clean = term.trim()
      if (!clean) {
        clearTerm()
        return
      }
      applySearchQuery(clean, { navigate: true })
      clearTerm()
    }

    useImperativeHandle(ref, () => ({
      clear: clearTerm,
      focus: () => inputRef.current?.focus(),
    }))

    const prevPathnameRef = useRef(pathname)
    useEffect(() => {
      if (prevPathnameRef.current === pathname) return
      prevPathnameRef.current = pathname
      const id = window.requestAnimationFrame(() => clearTerm())
      return () => window.cancelAnimationFrame(id)
    }, [pathname, clearTerm])

    const vh = state.vvh ?? state.viewport.height
    const listRef = useIOSBoundaryScrollLock(state.mobileSearchOpen)

    const onPickCategory = useCallback(
      (slug: string) => {
        toggleCategory(slug, { navigate: true })
        clearTerm()
      },
      [toggleCategory, clearTerm]
    )

    const onPickLocation = useCallback(
      (loc: string) => {
        toggleLocation(loc, { navigate: true })
        clearTerm()
      },
      [toggleLocation, clearTerm]
    )

    const onPickProvider = useCallback(
      (slug: string) => {
        router.push(`/modelo/${slug}`)
        clearTerm()
      },
      [router, clearTerm]
    )

    return (
      <>
        <div
          id="search-box"
          className={cn(
            containerStyles[variant],
            'bg-(--brand-bg-light)/90 dark:bg-(--brand-surface-dark) md:bg-transparent md:dark:bg-transparent md:z-30',
            className
          )}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="relative basis-2/3">
            <input
              ref={inputRef}
              type="text"
              value={term}
              name="mp-provider-search"
              aria-label="Buscar modelos, ubicaciones o categorías"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              data-lpignore="true"
              data-form-type="other"
              onChange={(e) => setTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="¿Qué modelo buscas?"
              className={cn(
                'input rounded-r-none search-input text-[16px] placeholder:text-sm pt-2 pb-2.25 md:text-sm md:py-2 h-10 md:h-auto'
              )}
              onPointerDownCapture={(e) => e.stopPropagation()}
            />

            {isMobile && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  clearTerm()
                  actions.requestMobileSearch('close')
                }}
                aria-label="Cerrar búsqueda"
                className={cn('close-search-btn px-2 py-2.5')}
              >
                <FontAwesomeIcon icon={faCircleArrowDown} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleSearch}
            aria-label="Buscar"
            className={cn(
              'px-6 py-2 cta-bg rounded-r-full rounded-l-none basis-1/3 cursor-pointer'
            )}
          >
            {!isMobile && <FontAwesomeIcon icon={faMagnifyingGlass} />}
            {isMobile && <span>Buscar</span>}
          </button>

          <div
            className={cn(
              'search-results-box absolute left-0 z-3 md:pb-0 w-full',
              'top-full md:rounded-b-lg',
              totalResults === 1 && 'to-300%',
              hasResults && 'pb-10',
              variant === 'header' &&
                'bg-linear-to-b gradient via-none left-1/2 -translate-x-1/2 transition-all duration-300 w-auto'
            )}
            style={{
              height: hasResults && vh && isMobile ? `${vh}px` : undefined,
            }}
            ref={listRef}
          >
            <SuggestionsContent
              hasResults={hasResults}
              totalLocations={totalLocations}
              totalProviders={totalProviders}
              suggestions={suggestions}
              onPickCategory={onPickCategory}
              onPickLocation={onPickLocation}
              onPickProvider={onPickProvider}
              onSubmit={handleSearch}
            />

            {isMobile && state.mobileSearchOpen && state.autoSearchSuppressed && hasResults && (
              <p className="text-sm text-center text-white py-6">
                ¿Quieres reactivar el hint de búsqueda? →{' '}
                <button
                  type="button"
                  onClick={() => {
                    actions.setAutoSearchSuppressed(false)
                    actions.showHintToast('Hint de búsqueda reactivado.')
                  }}
                  className="underline cursor-pointer"
                >
                  Reactivar
                </button>
              </p>
            )}
          </div>
        </div>
        {!isMobile && hasResults && (
          <div className={cn('search-overlay z-20')} onClick={clearTerm}>
            <div className="overlay-bg"></div>
          </div>
        )}
      </>
    )
  }
)
ProvidersSearch.displayName = 'ProvidersSearch'
export default ProvidersSearch
