/*
  WISHLIST — FloatSearch

  □ Add explicit close button (setHasResults(false))
  □ Support ESC to close dropdown
  □ Toggle collapse/visibility for full search UI
  □ Persist collapsed state (localStorage)

*/

'use client'

import React, { useState, useMemo, useEffect, forwardRef, useImperativeHandle, useCallback, useRef} from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { providers } from '@/data/providers'
import type { Provider } from '@/interfaces/provider'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleArrowDown, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'
import { useUI } from "@/context/UIContext"
interface Props {
  variant?: 'header' | 'mobile' | 'floating'
  //dropdownDirection?: 'down' | 'up' // reserved — currently unused
  className?: string
  ProvidersSearch?: React.ReactNode
}

type PredictiveSuggestions = {
  services: string[]
  locations: string[]
  providers: Provider[]
  categories: string[]
}

export type ProvidersSearchHandle = {
  clear: () => void
  focus: () => void
}

const normalize = (value: unknown) =>
    String(value ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')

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
      const atBottom =
        el.scrollTop + el.clientHeight >= el.scrollHeight - 1

      if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
        ev.preventDefault()
      }
    }

    el.addEventListener("touchstart", onTouchStart, { passive: true })
    el.addEventListener("touchmove", onTouchMove, { passive: false })

    return () => {
      el.removeEventListener("touchstart", onTouchStart)
      el.removeEventListener("touchmove", onTouchMove)
    }
  }, [active])

  return ref
}

type SuggestionsContentProps = {
  hasResults: boolean
  totalResults: number
  totalServices: number
  totalLocations: number
  totalProviders: number
  totalCategories: number
  suggestions: PredictiveSuggestions
  variant: 'header' | 'mobile' | 'floating'
  onPickService: (s: string) => void
  onPickLocation: (l: string) => void
  onPickProvider: (slug: string) => void
  onSubmit: () => void
}

const SuggestionsContent = React.memo(function SuggestionsContent({
  hasResults,
  //totalResults,
  totalServices,
  totalLocations,
  totalProviders,
  //totalCategories,
  suggestions,
  //variant,
  onPickService,
  onPickLocation,
  onPickProvider,
  onSubmit,
}: SuggestionsContentProps) {
  const { state } = useUI()

  if (!hasResults) return null
  
  const isMobile = state.isMobile
  
  return (
    <div className={cn('theme-search-shadow md:flex md:justify-center md:py-2 md:px-10', isMobile && 'text-white bg-(--brand-cta)/10 backdrop-blur')}>
      {/* Categories */}
      {suggestions.categories.length > 0 && (
        <div className={cn("py-4", totalServices && totalLocations && totalProviders && isMobile && "border-b border-white/20")}>
          <div className="px-6 py-2 text-xs opacity-75 font-normal">Categorías</div>
          {suggestions.categories.map(s => (
            <div
              key={s}
              onClick={() => onPickService(s)}
              className="px-6 py-2 cursor-pointer md:hover:bg-(--brand-bg-light-deep)/10 md:dark:hover:bg-white/10 capitalize"
            >
              {s}
            </div>
          ))}
        </div>
      )}

      {/* Servicios */}
      {suggestions.services.length > 0 && (
        <div className={cn("py-4", totalLocations && totalProviders && isMobile && "border-b border-white/20")}>
          <div className="px-6 py-2 text-xs opacity-75 font-normal">Servicios</div>
          {suggestions.services.map(s => (
            <div
              key={s}
              onClick={() => onPickService(s)}
              className="px-6 py-2 cursor-pointer md:hover:bg-(--brand-bg-light-deep)/10 md:dark:hover:bg-white/10"
            >
              {s}
            </div>
          ))}
        </div>
      )}

      {/* Ubicaciones */}
      {suggestions.locations.length > 0 && (
        <div className={cn("py-4", totalProviders && isMobile && "border-b border-white/20")}>
          <div className="px-6 py-2 text-xs opacity-75 font-normal">Ubicaciones</div>
          {suggestions.locations.map(l => (
            <div
              key={l}
              onClick={() => onPickLocation(l)}
              className="px-6 py-2 cursor-pointer md:hover:bg-(--brand-bg-light-deep)/10 md:dark:hover:bg-white/10"
            >
              {l}
            </div>
          ))}
        </div>
      )}

      {/* Providers */}
      {suggestions.providers.length > 0 && (
        <div className='py-4'>
          <div className="px-6 py-2 text-xs opacity-75 font-normal">Modelos</div>
          {suggestions.providers.map(p => (
            <div
              key={p.id}
              onClick={() => onPickProvider(p.slug)}
              className="px-6 py-2 cursor-pointer md:hover:bg-(--brand-bg-light-deep)/10 md:dark:hover:bg-white/10"
            >
              <div className="font-semibold leading-tight">{p.name}</div>
              <div className="text-xs opacity-60 truncate">{p.title}</div>
            </div>
          ))}
        </div>
      )}

      {/* CTA Ver todos */}
      <div className='md:flex md:items-center md:px-6 md:min-w-54'>
        <button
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
  const [query, setQuery] = useState('') // lo que gatilla suggestions
  const { state, actions } = useUI()
  const isMobile = state.isMobile
  
 
  const inputRef = useRef<HTMLInputElement>(null)

  const containerStyles = {
    header: 'hidden md:flex justify-center items-center text-sm',
    mobile: 'flex w-full max-w-full min-w-0',
    floating: 'flex w-full items-center', //sinnutilizar aún
  }

  useEffect(() => {
    const id = window.setTimeout(() => setQuery(term), 120) // debounce real
    return () => window.clearTimeout(id)
  }, [term])

  
   
  const searchIndex = useMemo(() => {
    return providers.map(p => ({
      provider: p,

      nameN: normalize(p.name),
      titleN: normalize(p.title),

      location: p.location,
      locationN: normalize(p.location),

      services: (p.services ?? []).map(s => ({
        orig: s,
        norm: normalize(s),
      })),

      categories: (p.categories ?? []).map(c => ({
      orig: c,
      norm: normalize(c),
      })),

    }))
  }, [])

  const suggestions: PredictiveSuggestions = useMemo(() => {
  const EMPTY = { services: [], locations: [], providers: [], categories: [], }

  const q = normalize(query)
  if (!q) return EMPTY

  const matchedServices = Array.from(
    new Set(
      searchIndex
        .flatMap(x => x.services)
        .filter(s => s.norm.includes(q))
        .map(s => s.orig)
    )
  ).slice(0, 5)

  const matchedLocations = Array.from(
    new Set(
      searchIndex
        .filter(x => x.locationN.includes(q))
        .map(x => x.location)
    )
  ).slice(0, 5)

  const matchedCategories = Array.from(
    new Set(
      searchIndex
        .flatMap(x => x.categories)
        .filter(c => c.norm.includes(q))
        .map(c => c.orig)
    )
  ).slice(0, 5)

  const matchedProviders =
    searchIndex
      .filter(x => x.nameN.includes(q) || x.titleN.includes(q))
      .slice(0, 5)
      .map(x => x.provider)

  return {
    categories: matchedCategories,
    services: matchedServices,
    locations: matchedLocations,
    providers: matchedProviders,
  }
}, [query, searchIndex])

  const totalServices = suggestions.services.length || 0 
  const totalLocations = suggestions.locations.length || 0 
  const totalProviders = suggestions.providers.length || 0 
  const totalCategories = suggestions.categories.length || 0 

  const totalResults = totalServices + totalLocations + totalProviders + totalCategories  
  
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
  
  
 const handleSearch = () => {
    const clean = term.trim()

    if (!clean) {
      clearTerm() // 🔥 cerramos UI igual
      return
    }

    router.push(`/search?q=${encodeURIComponent(clean)}`)
    clearTerm()
  }

  const clearTerm = useCallback(() => { 
    // Esto es para en limpiar el campo
    setTerm('')
    setQuery('')
    setSearchResultsOpen(false)
    actions.requestMobileSearch('close')
  }, [actions, setSearchResultsOpen])
  
 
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
  const onPickService = useCallback((s: string) => {
  router.push(`/search?q=${encodeURIComponent(s)}`)
  }, [router])

  const onPickLocation = useCallback((l: string) => {
    router.push(`/search?q=${encodeURIComponent(l)}`)
  }, [router])

  const onPickProvider = useCallback((slug: string) => {
    router.push(`/modelo/${slug}`)
  }, [router])




  return (
   <>
     

    <div id="search-box" className={cn(containerStyles[variant], "bg-(--brand-bg-light)/90 dark:bg-(--brand-surface-dark) md:bg-transparent md:dark:bg-transparent md:z-30",  className)} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>   
      <div className='relative basis-2/3'>
        <input
          ref={inputRef}
          type="text"
          value={term}
          name="mp-provider-search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          data-lpignore="true"
          data-form-type="other"
          onChange={(e) => setTerm(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()} 
          placeholder="¿Qué modelo buscas?"
          className={cn("input rounded-r-none search-input text-[16px] placeholder:text-sm pt-2 pb-2.25 md:text-sm md:py-2 h-10 md:h-auto"
          )} 
          onPointerDownCapture={(e) =>  e.stopPropagation()}
      
        />

        {isMobile && ( 
        <button
          onClick={(e) => {e.stopPropagation();clearTerm();actions.requestMobileSearch('close')}}
          className={cn("close-search-btn px-2 py-2.5"
          )}
        >
          <FontAwesomeIcon icon={faCircleArrowDown} />
        </button>
        )}
      </div>
      

      <button
        onClick={() => {handleSearch()}}
        className={cn("px-6 py-2 cta-bg rounded-r-full rounded-l-none basis-1/3 cursor-pointer"
        )}
        >
        {!isMobile &&(
        <FontAwesomeIcon icon={faMagnifyingGlass} />
        )}
        {isMobile &&(
        <span>Buscar</span>
        )}
      </button>

       
        <div 
          className={cn('search-results-box absolute left-0 z-3 md:pb-0 w-full',
            'top-full md:rounded-b-lg',      
            totalResults === 1 && 'to-300%',
            hasResults && 'pb-10',
            variant === 'header' && 'bg-linear-to-b gradient via-none left-1/2 -translate-x-1/2 transition-all duration-300 w-auto'
          )}
          style={{ height: hasResults && vh && isMobile ? `${vh}px` : undefined}}
          ref={listRef}
        >

          <SuggestionsContent
            hasResults={hasResults}
            totalResults={totalResults}
            totalServices={totalServices}
            totalLocations={totalLocations}
            totalProviders={totalProviders}
            totalCategories={totalCategories}
            suggestions={suggestions}
            variant={variant}
            onPickService={onPickService}
            onPickLocation={onPickLocation}
            onPickProvider={onPickProvider}
            onSubmit={handleSearch}
          />

          {isMobile && state.mobileSearchOpen &&(
          <p className={cn("text-sm text-center text-white py-6")}>¿Quieres reactivar el hint de búsqueda? → <button>Reactivar</button></p>
          )}
        </div> 
           
    </div>
    {!isMobile && hasResults && (<div className={cn('search-overlay z-20')} onClick={clearTerm}><div className='overlay-bg'></div></div>)}

  </> 
  )}
)
ProvidersSearch.displayName = 'ProvidersSearch';
export default ProvidersSearch
