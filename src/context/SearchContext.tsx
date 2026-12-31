'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { Provider } from '@/interfaces/provider'
import { useSiteConfig } from '@/context/SiteConfigContext'
import {
  EMPTY_SEARCH_FILTERS,
  areFiltersEqual,
  computeCatalogFacets,
  filterProviders,
  hasActiveFacetFilters,
  hasActiveSearchFilters,
  serializeFiltersToQuery,
  type CatalogFacets,
  type SearchFilters,
} from '@/lib/searchFilters'

const STORAGE_KEY = 'mp_search_filters_v1'

interface UpdateOptions {
  navigate?: boolean
}

interface SearchContextValue {
  providers: Provider[]
  filters: SearchFilters
  facets: CatalogFacets
  filteredProviders: Provider[]
  hasActiveFilters: boolean
  hasFacetFilters: boolean
  setQuery: (q: string, options?: UpdateOptions) => void
  clearQuery: (options?: UpdateOptions) => void
  toggleCategory: (slug: string, options?: UpdateOptions) => void
  toggleLocation: (location: string, options?: UpdateOptions) => void
  setPriceRange: (
    minPrice: number | null,
    maxPrice: number | null,
    options?: UpdateOptions
  ) => void
  clearFacets: (options?: UpdateOptions) => void
  navigateToSearch: () => void
  applyFiltersFromUrl: (next: SearchFilters) => void
  resetFilters: (options?: UpdateOptions) => void
}

const SearchContext = createContext<SearchContextValue | null>(null)

function readStoredFilters(): SearchFilters | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SearchFilters>
    return {
      q: typeof parsed.q === 'string' ? parsed.q : '',
      categories: Array.isArray(parsed.categories)
        ? parsed.categories.filter((c): c is string => typeof c === 'string')
        : [],
      locations: Array.isArray(parsed.locations)
        ? parsed.locations.filter((l): l is string => typeof l === 'string')
        : [],
      minPrice:
        typeof parsed.minPrice === 'number' && Number.isFinite(parsed.minPrice)
          ? parsed.minPrice
          : null,
      maxPrice:
        typeof parsed.maxPrice === 'number' && Number.isFinite(parsed.maxPrice)
          ? parsed.maxPrice
          : null,
    }
  } catch {
    return null
  }
}

function writeStoredFilters(filters: SearchFilters) {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(filters))
  } catch {
    // Ignore storage errors (private browsing / quota)
  }
}

function clearStoredFilters() {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function SearchProvider({
  initialProviders,
  children,
}: {
  initialProviders: Provider[]
  children: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const siteConfig = useSiteConfig()

  const [filters, setFilters] = useState<SearchFilters>(EMPTY_SEARCH_FILTERS)
  const [hydrated, setHydrated] = useState(false)

  // Hydrate persisted search filters from sessionStorage after mount (SSR-safe)
  useEffect(() => {
    const hydrate = () => {
      if (pathname !== '/search') {
        const stored = readStoredFilters()
        if (stored) {
          setFilters(stored)
        }
      }
      setHydrated(true)
    }
    hydrate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const facets = useMemo(
    () => computeCatalogFacets(initialProviders, siteConfig.categories),
    [initialProviders, siteConfig.categories]
  )

  const filteredProviders = useMemo(
    () => filterProviders(initialProviders, filters, siteConfig.categories),
    [initialProviders, filters, siteConfig.categories]
  )

  const hasFacetFilters = useMemo(
    () => hasActiveFacetFilters(filters, facets.priceBounds),
    [filters, facets.priceBounds]
  )

  const hasActiveFilters = useMemo(
    () => hasActiveSearchFilters(filters, facets.priceBounds),
    [filters, facets.priceBounds]
  )

  // Persist to sessionStorage once hydrated
  useEffect(() => {
    if (!hydrated) return
    if (hasActiveFilters) {
      writeStoredFilters(filters)
    } else {
      clearStoredFilters()
    }
  }, [filters, hasActiveFilters, hydrated])

  const commitFilters = useCallback(
    (next: SearchFilters, options?: UpdateOptions) => {
      setFilters(next)
      const shouldNavigate = options?.navigate ?? true
      if (!shouldNavigate) return

      const qs = serializeFiltersToQuery(next, facets.priceBounds)
      const targetUrl = qs ? `/search?${qs}` : '/search'

      if (pathname === '/search') {
        router.replace(targetUrl, { scroll: false })
      } else {
        router.push(targetUrl)
      }
    },
    [facets.priceBounds, pathname, router]
  )

  const setQuery = useCallback(
    (q: string, options?: UpdateOptions) => {
      const next: SearchFilters = { ...filters, q: q.trim() }
      commitFilters(next, options)
    },
    [filters, commitFilters]
  )

  const clearQuery = useCallback(
    (options?: UpdateOptions) => {
      const next: SearchFilters = { ...filters, q: '' }
      const shouldNavigate = Boolean(options?.navigate && pathname === '/search')
      commitFilters(next, { navigate: shouldNavigate })
    },
    [filters, pathname, commitFilters]
  )

  const toggleCategory = useCallback(
    (slug: string, options?: UpdateOptions) => {
      const normalized = slug.trim().toLowerCase()
      if (!normalized) return
      const exists = filters.categories.includes(normalized)
      const nextCats = exists
        ? filters.categories.filter((c) => c !== normalized)
        : [...filters.categories, normalized]
      commitFilters({ ...filters, categories: nextCats }, options)
    },
    [filters, commitFilters]
  )

  const toggleLocation = useCallback(
    (location: string, options?: UpdateOptions) => {
      const clean = location.trim()
      if (!clean) return
      const exists = filters.locations.some(
        (l) => l.toLowerCase() === clean.toLowerCase()
      )
      const nextLocs = exists
        ? filters.locations.filter((l) => l.toLowerCase() !== clean.toLowerCase())
        : [...filters.locations, clean]
      commitFilters({ ...filters, locations: nextLocs }, options)
    },
    [filters, commitFilters]
  )

  const setPriceRange = useCallback(
    (
      minPrice: number | null,
      maxPrice: number | null,
      options?: UpdateOptions
    ) => {
      const cleanMin =
        typeof minPrice === 'number' && minPrice > facets.priceBounds.min
          ? minPrice
          : null
      const cleanMax =
        typeof maxPrice === 'number' &&
        facets.priceBounds.max > 0 &&
        maxPrice < facets.priceBounds.max
          ? maxPrice
          : null
      commitFilters({ ...filters, minPrice: cleanMin, maxPrice: cleanMax }, options)
    },
    [filters, facets.priceBounds, commitFilters]
  )

  const clearFacets = useCallback(
    (options?: UpdateOptions) => {
      const next: SearchFilters = {
        ...EMPTY_SEARCH_FILTERS,
        q: filters.q,
      }
      const shouldNavigate = Boolean(options?.navigate && pathname === '/search')
      commitFilters(next, { navigate: shouldNavigate })
    },
    [filters.q, pathname, commitFilters]
  )

  const navigateToSearch = useCallback(() => {
    const qs = serializeFiltersToQuery(filters, facets.priceBounds)
    const targetUrl = qs ? `/search?${qs}` : '/search'
    if (pathname === '/search') {
      router.replace(targetUrl, { scroll: false })
    } else {
      router.push(targetUrl)
    }
  }, [filters, facets.priceBounds, pathname, router])

  const applyFiltersFromUrl = useCallback((next: SearchFilters) => {
    setFilters((prev) => (areFiltersEqual(prev, next) ? prev : next))
  }, [])

  const resetFilters = useCallback(
    (options?: UpdateOptions) => {
      clearStoredFilters()
      setFilters(EMPTY_SEARCH_FILTERS)
      if (options?.navigate && pathname === '/search') {
        router.replace('/search', { scroll: false })
      }
    },
    [pathname, router]
  )

  const value = useMemo<SearchContextValue>(
    () => ({
      providers: initialProviders,
      filters,
      facets,
      filteredProviders,
      hasActiveFilters,
      hasFacetFilters,
      setQuery,
      clearQuery,
      toggleCategory,
      toggleLocation,
      setPriceRange,
      clearFacets,
      navigateToSearch,
      applyFiltersFromUrl,
      resetFilters,
    }),
    [
      initialProviders,
      filters,
      facets,
      filteredProviders,
      hasActiveFilters,
      hasFacetFilters,
      setQuery,
      clearQuery,
      toggleCategory,
      toggleLocation,
      setPriceRange,
      clearFacets,
      navigateToSearch,
      applyFiltersFromUrl,
      resetFilters,
    ]
  )

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export function useSearch(): SearchContextValue {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error('useSearch must be used within <SearchProvider />')
  return ctx
}
