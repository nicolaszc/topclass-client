'use client'

import { useCallback, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronLeft,
  faChevronRight,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import type { ProviderPublicMediaItem } from '@/interfaces/media'

interface Props {
  items: ProviderPublicMediaItem[]
  initialIndex: number | null
  onClose: () => void
}

export default function MediaLightbox({ items, initialIndex, onClose }: Props) {
  const [index, setIndex] = useState<number>(initialIndex ?? 0)
  const isOpen = initialIndex !== null && items.length > 0
  const safeIndex = items.length > 0 ? ((index % items.length) + items.length) % items.length : 0
  const activeItem = isOpen ? items[safeIndex] : null
  const hasMultiple = items.length > 1

  const goPrev = useCallback(() => {
    if (items.length < 2) return
    setIndex((prev) => (prev - 1 + items.length) % items.length)
  }, [items.length])

  const goNext = useCallback(() => {
    if (items.length < 2) return
    setIndex((prev) => (prev + 1) % items.length)
  }, [items.length])

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        goPrev()
      } else if (e.key === 'ArrowRight') {
        goNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, goPrev, goNext])

  if (!isOpen || !activeItem) return null

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center bg-black/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title || 'Galería'}
      onClick={onClose}
    >
      {/* Counter */}
      <div className="absolute top-4 left-4 z-10 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
        {safeIndex + 1} / {items.length}
      </div>

      {/* Close button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
        aria-label="Cerrar"
        className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 cursor-pointer"
      >
        <FontAwesomeIcon icon={faXmark} className="text-xl" />
      </button>

      {/* Previous button */}
      {hasMultiple && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            goPrev()
          }}
          aria-label="Anterior"
          className="absolute left-3 md:left-6 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 cursor-pointer"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="text-lg" />
        </button>
      )}

      {/* Active media */}
      <div
        className="flex max-h-[90vh] max-w-[92vw] items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {activeItem.type === 'video' ? (
          <video
            key={activeItem.src}
            src={activeItem.src}
            poster={activeItem.thumb ?? undefined}
            controls
            autoPlay
            playsInline
            className="max-h-[90vh] max-w-[92vw] rounded-lg bg-black"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={activeItem.src}
            src={activeItem.src}
            alt={activeItem.title || 'Imagen'}
            className="max-h-[90vh] max-w-[92vw] object-contain rounded-lg select-none"
          />
        )}
      </div>

      {/* Next button */}
      {hasMultiple && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            goNext()
          }}
          aria-label="Siguiente"
          className="absolute right-3 md:right-6 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 cursor-pointer"
        >
          <FontAwesomeIcon icon={faChevronRight} className="text-lg" />
        </button>
      )}
    </div>
  )
}
