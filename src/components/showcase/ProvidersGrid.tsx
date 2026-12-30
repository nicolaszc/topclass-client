'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ProviderCard from '@/components/showcase/ProviderCard'
import ActiveFiltersBar from '@/components/search/ActiveFiltersBar'
import type { Provider } from '@/interfaces/provider'
import SectionTitle from '@/components/ui/SectionTitle'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faRotateLeft, faSquarePlus } from '@fortawesome/free-solid-svg-icons'
import Logo from '@/components/ui/Logo'
import { FILTER_ITEM_MOTION } from '@/lib/uiMotion'
import { useSearch } from '@/context/SearchContext'

interface Props {
  providers: Provider[]
  title?: string
  showActiveFiltersBar?: boolean
  showAll?: boolean
}

export default function ProvidersGrid({
  providers,
  title,
  showActiveFiltersBar = false,
  showAll = false,
}: Props) {
  const { resetFilters, hasActiveFilters } = useSearch()
  const INITIAL = 9
  const STEP = 10

  const computeNextVisible = (current: number) => {
    const remaining = providers.length - current
    if (remaining <= STEP + 1) {
      return providers.length
    }
    return current + STEP
  }

  const getInitialVisible = () => {
    if (showAll) return providers.length
    const remaining = providers.length - INITIAL
    if (remaining <= 1) {
      return providers.length
    }
    return INITIAL
  }

  const [visible, setVisible] = useState(getInitialVisible)

  const shown = showAll ? providers : providers.slice(0, visible)
  const remaining = showAll ? 0 : providers.length - visible
  const hasMore = remaining > 1

  return (
    <div className="mx-auto max-w-7xl px-3 md:px-6 pt-8 pb-16 flex flex-wrap">
      {title && (
        <SectionTitle
          className=""
          title={
            <>
              {title}
              <span className="opacity-60 ml-1">({providers.length})</span>
            </>
          }
        />
      )}

      {showActiveFiltersBar && (
        <ActiveFiltersBar resultCount={providers.length} navigateOnChange={true} />
      )}

      {providers.length === 0 ? (
        <div className="basis-full rounded-md bg-(--brand-glass-bg) glass-blur px-6 py-16 text-center text-white">
          <p className="text-base font-medium">
            No encontramos modelos que coincidan con estos filtros.
          </p>
          <p className="mt-1 text-sm text-white/70">
            Prueba quitando alguna categoría, ubicación o ampliando el rango de precio.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => resetFilters({ navigate: true })}
              className="mt-6 inline-flex items-center gap-2 cta-bg rounded-full px-6 py-2 text-sm cursor-pointer"
            >
              <FontAwesomeIcon icon={faRotateLeft} />
              <span>Limpiar filtros</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-4 lg:grid-cols-5 basis-full">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((provider, index) => (
              <motion.div key={provider.id} {...FILTER_ITEM_MOTION}>
                <ProviderCard provider={provider} priority={index < 2} />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* LOAD MORE CARD */}
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisible((v) => computeNextVisible(v))}
              className="bg-linear-to-t gradient via-none theme-shadow theme-card flex flex-col items-center justify-center md:min-h-48 text-white shake-element overflow-hidden cursor-pointer"
            >
              <Logo className="scale-60 md:scale-80 mb-8 no-sparkle" />
              <div className="flex text-sm text-white/80">
                <FontAwesomeIcon icon={faSquarePlus} className="text-xl me-1" />
                Ver más modelos
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
