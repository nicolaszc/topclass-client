import type { Provider } from '@/interfaces/provider'
import type { SiteCategoryItem } from '@/lib/theme'

export interface SearchFilters {
  q: string
  categories: string[]
  locations: string[]
  minPrice: number | null
  maxPrice: number | null
}

export interface PriceBounds {
  min: number
  max: number
}

export interface CategoryFacet extends SiteCategoryItem {
  count: number
}

export interface CatalogFacets {
  categories: CategoryFacet[]
  locations: string[]
  priceBounds: PriceBounds
}

export interface ActiveSearchContext {
  label: 'Comuna' | 'Categoría' | 'Búsqueda'
  value: string
  full: string
}

export const EMPTY_SEARCH_FILTERS: SearchFilters = {
  q: '',
  categories: [],
  locations: [],
  minPrice: null,
  maxPrice: null,
}

export function normalizeSearchText(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export function getEffectivePrice(provider: Provider): number {
  const base = typeof provider.priceFrom === 'number' ? provider.priceFrom : 0
  const sale =
    typeof provider.salePrice === 'number' && provider.salePrice > 0
      ? provider.salePrice
      : null
  if (sale !== null && (base <= 0 || sale < base)) {
    return sale
  }
  return base > 0 ? base : 0
}

export function computeCatalogFacets(
  providers: Provider[],
  siteCategories: SiteCategoryItem[]
): CatalogFacets {
  const locSet = new Set<string>()
  const catCounts = new Map<string, number>()
  let minPrice = Number.POSITIVE_INFINITY
  let maxPrice = 0

  for (const p of providers) {
    const loc = (p.location ?? '').trim()
    if (loc) locSet.add(loc)

    const price = getEffectivePrice(p)
    if (price > 0) {
      if (price < minPrice) minPrice = price
      if (price > maxPrice) maxPrice = price
    }

    const uniqueCats = new Set((p.categories ?? []).map((c) => c.trim().toLowerCase()))
    for (const c of uniqueCats) {
      if (!c) continue
      catCounts.set(c, (catCounts.get(c) ?? 0) + 1)
    }
  }

  const locations = Array.from(locSet).sort((a, b) => a.localeCompare(b, 'es'))

  const priceBounds: PriceBounds =
    minPrice !== Number.POSITIVE_INFINITY && maxPrice >= minPrice
      ? { min: minPrice, max: maxPrice }
      : { min: 0, max: 0 }

  const categories: CategoryFacet[] = siteCategories.map((cat) => ({
    slug: cat.slug,
    label: cat.label,
    count: catCounts.get(cat.slug.toLowerCase()) ?? 0,
  }))

  return {
    categories,
    locations,
    priceBounds,
  }
}

export function filterProviders(
  providers: Provider[],
  filters: SearchFilters,
  siteCategories: SiteCategoryItem[]
): Provider[] {
  const qNorm = normalizeSearchText(filters.q)
  const selectedCats = filters.categories.map((c) => c.trim().toLowerCase()).filter(Boolean)
  const selectedLocsNorm = new Set(
    filters.locations.map((l) => normalizeSearchText(l)).filter(Boolean)
  )
  const hasMin = typeof filters.minPrice === 'number' && Number.isFinite(filters.minPrice)
  const hasMax = typeof filters.maxPrice === 'number' && Number.isFinite(filters.maxPrice)

  const catLabelMap = new Map<string, string>()
  for (const cat of siteCategories) {
    catLabelMap.set(cat.slug.toLowerCase(), normalizeSearchText(cat.label))
  }

  return providers.filter((p) => {
    // 1. Free-text query (matches name, title, location, services, categories slug/label, description)
    if (qNorm) {
      const catMatches = (p.categories ?? []).some((slug) => {
        const sNorm = normalizeSearchText(slug)
        const lNorm = catLabelMap.get(slug.toLowerCase()) ?? ''
        return sNorm.includes(qNorm) || lNorm.includes(qNorm)
      })
      const textHit =
        normalizeSearchText(p.name).includes(qNorm) ||
        normalizeSearchText(p.title).includes(qNorm) ||
        normalizeSearchText(p.location).includes(qNorm) ||
        normalizeSearchText(p.description).includes(qNorm) ||
        (p.services ?? []).some((s) => normalizeSearchText(s).includes(qNorm)) ||
        catMatches

      if (!textHit) return false
    }

    // 2. Categories (AND across multiple selected categories for incremental narrowing)
    if (selectedCats.length > 0) {
      const providerCats = new Set((p.categories ?? []).map((c) => c.trim().toLowerCase()))
      const allMatch = selectedCats.every((c) => providerCats.has(c))
      if (!allMatch) return false
    }

    // 3. Locations (OR across selected locations)
    if (selectedLocsNorm.size > 0) {
      const pLocNorm = normalizeSearchText(p.location)
      if (!selectedLocsNorm.has(pLocNorm)) return false
    }

    // 4. Price range
    if (hasMin || hasMax) {
      const price = getEffectivePrice(p)
      if (price <= 0) return false
      if (hasMin && price < (filters.minPrice as number)) return false
      if (hasMax && price > (filters.maxPrice as number)) return false
    }

    return true
  })
}

export function hasActiveFacetFilters(
  filters: SearchFilters,
  priceBounds: PriceBounds
): boolean {
  if (filters.categories.length > 0) return true
  if (filters.locations.length > 0) return true

  const minActive =
    typeof filters.minPrice === 'number' && filters.minPrice > priceBounds.min
  const maxActive =
    typeof filters.maxPrice === 'number' &&
    priceBounds.max > 0 &&
    filters.maxPrice < priceBounds.max

  return minActive || maxActive
}

export function hasActiveSearchFilters(
  filters: SearchFilters,
  priceBounds: PriceBounds
): boolean {
  if (filters.q.trim() !== '') return true
  return hasActiveFacetFilters(filters, priceBounds)
}

export function formatActiveSearchContext(
  q: string,
  facets: CatalogFacets
): ActiveSearchContext | null {
  const clean = q.trim()
  if (!clean) return null

  const qNorm = normalizeSearchText(clean)

  const matchedLocation = facets.locations.find(
    (loc) => normalizeSearchText(loc) === qNorm
  )
  if (matchedLocation) {
    return {
      label: 'Comuna',
      value: matchedLocation,
      full: `Comuna: ${matchedLocation}`,
    }
  }

  const matchedCategory = facets.categories.find(
    (cat) =>
      normalizeSearchText(cat.label) === qNorm ||
      normalizeSearchText(cat.slug) === qNorm
  )
  if (matchedCategory) {
    return {
      label: 'Categoría',
      value: matchedCategory.label,
      full: `Categoría: ${matchedCategory.label}`,
    }
  }

  return {
    label: 'Búsqueda',
    value: clean,
    full: `Búsqueda: ${clean}`,
  }
}

export function serializeFiltersToQuery(
  filters: SearchFilters,
  priceBounds: PriceBounds
): string {
  const params = new URLSearchParams()

  if (filters.q.trim() !== '') {
    params.set('q', filters.q.trim())
  }
  if (filters.categories.length > 0) {
    params.set('cat', filters.categories.join(','))
  }
  if (filters.locations.length > 0) {
    params.set('loc', filters.locations.join(','))
  }
  if (typeof filters.minPrice === 'number' && filters.minPrice > priceBounds.min) {
    params.set('minPrice', String(filters.minPrice))
  }
  if (
    typeof filters.maxPrice === 'number' &&
    priceBounds.max > 0 &&
    filters.maxPrice < priceBounds.max
  ) {
    params.set('maxPrice', String(filters.maxPrice))
  }

  return params.toString()
}

export function parseFiltersFromSearchParams(
  params: Record<string, string | string[] | undefined> | URLSearchParams
): SearchFilters {
  const get = (key: string): string => {
    if (params instanceof URLSearchParams) {
      return params.get(key) ?? ''
    }
    const raw = params[key]
    if (Array.isArray(raw)) return raw[0] ?? ''
    return raw ?? ''
  }

  const q = get('q').trim()
  const categories = get('cat')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  const locations = get('loc')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const minRaw = get('minPrice')
  const maxRaw = get('maxPrice')
  const minNum = minRaw !== '' ? Number(minRaw) : NaN
  const maxNum = maxRaw !== '' ? Number(maxRaw) : NaN

  return {
    q,
    categories: Array.from(new Set(categories)),
    locations: Array.from(new Set(locations)),
    minPrice: Number.isFinite(minNum) && minNum > 0 ? minNum : null,
    maxPrice: Number.isFinite(maxNum) && maxNum > 0 ? maxNum : null,
  }
}

export function areFiltersEqual(a: SearchFilters, b: SearchFilters): boolean {
  if (a.q !== b.q) return false
  if (a.minPrice !== b.minPrice) return false
  if (a.maxPrice !== b.maxPrice) return false
  if (a.categories.length !== b.categories.length) return false
  if (a.locations.length !== b.locations.length) return false
  for (let i = 0; i < a.categories.length; i++) {
    if (a.categories[i] !== b.categories[i]) return false
  }
  for (let i = 0; i < a.locations.length; i++) {
    if (a.locations[i] !== b.locations[i]) return false
  }
  return true
}
