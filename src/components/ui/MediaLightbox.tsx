'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { createPortal } from 'react-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronLeft,
  faChevronRight,
  faLock,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import MediaCounter from '@/components/ui/MediaCounter'

export interface LightboxMediaItem {
  src: string
  thumb: string | null
  type: 'image' | 'video'
  title?: string
}

interface Props {
  items: LightboxMediaItem[]
  initialIndex: number | null
  onClose: () => void
}

const SWIPE_THRESHOLD_PX = 45

export default function MediaLightbox({ items, initialIndex, onClose }: Props) {
  const [index, setIndex] = useState<number>(initialIndex ?? 0)
  const touchStartXRef = useRef<number | null>(null)

  useEffect(() => {
    if (initialIndex !== null) {
      setIndex(initialIndex)
    }
  }, [initialIndex])

  const isOpen = initialIndex !== null && items.length > 0
  const safeIndex =
    items.length > 0 ? ((index % items.length) + items.length) % items.length : 0
  const activeItem = isOpen ? items[safeIndex] : null
  const hasMultiple = items.length > 1

  const { imageCount, videoCount, unitLabel } = useMemo(() => {
    const videos = items.filter((item) => item.type === 'video').length
    const images = items.length - videos
    let unit = 'medios'
    if (videos === 0) {
      unit = items.length === 1 ? 'foto' : 'fotos'
    } else if (images === 0) {
      unit = items.length === 1 ? 'video' : 'videos'
    }
    return { imageCount: images, videoCount: videos, unitLabel: unit }
  }, [items])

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

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current
    const endX = e.changedTouches[0]?.clientX ?? null
    touchStartXRef.current = null
    if (startX === null || endX === null || !hasMultiple) return

    const deltaX = endX - startX
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return

    if (deltaX < 0) {
      goNext()
    } else {
      goPrev()
    }
  }

  if (!isOpen || !activeItem || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="fixed inset-0 z-80 flex items-center justify-center bg-black/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Visor de medios"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top bar: position on left, counter + close on right */}
      <div
        className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-4 py-3 md:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-full bg-white/10 px-3 py-1 text-xs md:text-sm font-medium text-white backdrop-blur-sm tabular-nums">
          {safeIndex + 1} de {items.length} {unitLabel}
        </div>

        <div className="flex items-center gap-2">
          <MediaCounter imageCount={imageCount} videoCount={videoCount} />

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="text-xl" />
          </button>
        </div>
      </div>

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
        {!activeItem.src ? (
          <div className="flex h-64 w-64 items-center justify-center rounded-md bg-white/10 text-white/50">
            <FontAwesomeIcon icon={faLock} className="text-4xl" />
          </div>
        ) : activeItem.type === 'video' ? (
          <video
            key={activeItem.src}
            src={activeItem.src}
            poster={activeItem.thumb ?? undefined}
            controls
            autoPlay
            playsInline
            className="max-h-[90vh] max-w-[92vw] rounded-md bg-black"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={activeItem.src}
            src={activeItem.src}
            alt={activeItem.title || 'Imagen'}
            className="max-h-[90vh] max-w-[92vw] object-contain rounded-md select-none"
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
    </div>,
    document.body
  )
}
