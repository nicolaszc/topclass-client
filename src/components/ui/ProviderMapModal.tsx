'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLocationDot, faXmark } from '@fortawesome/free-solid-svg-icons'
import { useUI } from '@/context/UIContext'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import ProviderMap from '@/components/ui/ProviderMap'

export default function ProviderMapModal() {
  const { state, actions } = useUI()
  const { mapModal } = state
  const isOpen = mapModal !== null

  useLockBodyScroll(isOpen)

  // Close with Escape
  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') actions.closeMapModal()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, actions])

  return (
    <AnimatePresence>
      {isOpen && mapModal && (
        <motion.div
          id="home-page-map"
          className="fixed inset-0 z-100 flex items-center justify-center p-4 md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          role="dialog"
          aria-modal="true"
          aria-label={`Ubicación de ${mapModal.title}`}
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Cerrar mapa"
            onClick={actions.closeMapModal}
            className="absolute inset-0 bg-black/70 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal panel */}
          <motion.div
            className="relative z-1 w-full max-w-4xl overflow-hidden rounded-2xl bg-(--brand-bg-dark) text-white shadow-2xl border border-white/10"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10 bg-(--brand-bg-dark)">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{mapModal.title}</p>
                <p className="text-xs text-white/70 flex items-center gap-1.5 truncate">
                  <FontAwesomeIcon icon={faLocationDot} className="text-(--brand-cta)" />
                  <span>{mapModal.location}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={actions.closeMapModal}
                aria-label="Cerrar mapa"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="text-base" />
              </button>
            </div>

            {/* Map container */}
            <div className="relative w-full h-[60vh] md:h-[65vh]">
              <ProviderMap
                lat={mapModal.lat}
                lng={mapModal.lng}
                location={mapModal.location}
                title={mapModal.title}
                allowExpand={false}
                interactiveByDefault={true}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
