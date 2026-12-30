'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronLeft,
  faChevronRight,
  faPause,
  faPlay,
  faVolumeHigh,
  faVolumeXmark,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import type { ProviderMoodEntry } from '@/interfaces/home'
import { cn } from '@/lib/utils'

interface Props {
  entries: ProviderMoodEntry[]
  activeProviderIndex: number
  imageDurationSec?: number
  videoMaxDurationSec?: number
  onProviderChange: (nextIndex: number) => void
  onClose: () => void
}

const SWIPE_THRESHOLD_PX = 45

export default function MoodViewerModal({
  entries,
  activeProviderIndex,
  imageDurationSec = 7,
  videoMaxDurationSec = 15,
  onProviderChange,
  onClose,
}: Props) {
  const [itemIndex, setItemIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(true)

  const startAtLastRef = useRef(false)
  const touchStartXRef = useRef<number | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const elapsedMsRef = useRef(0)
  const lastTickRef = useRef<number | null>(null)

  const safeProviderIndex =
    entries.length > 0
      ? ((activeProviderIndex % entries.length) + entries.length) % entries.length
      : 0
  const provider = entries[safeProviderIndex] ?? null
  const items = provider?.items ?? []
  const safeItemIndex =
    items.length > 0 ? Math.min(Math.max(0, itemIndex), items.length - 1) : 0
  const activeItem = items[safeItemIndex] ?? null

  // Reset item index whenever provider changes (or jump to last item when stepping backward)
  useEffect(() => {
    const count = provider?.items?.length ?? 0
    if (startAtLastRef.current && count > 0) {
      setItemIndex(count - 1)
    } else {
      setItemIndex(0)
    }
    startAtLastRef.current = false
    elapsedMsRef.current = 0
    lastTickRef.current = null
    setProgress(0)
  }, [safeProviderIndex, provider?.items?.length])

  // Reset elapsed timer when item changes
  useEffect(() => {
    elapsedMsRef.current = 0
    lastTickRef.current = null
    setProgress(0)
  }, [safeItemIndex])

  const goNext = useCallback(() => {
    if (!provider || entries.length === 0) return
    if (safeItemIndex < items.length - 1) {
      setItemIndex(safeItemIndex + 1)
      return
    }
    startAtLastRef.current = false
    const nextIdx = (safeProviderIndex + 1) % entries.length
    onProviderChange(nextIdx)
  }, [provider, entries.length, safeItemIndex, items.length, safeProviderIndex, onProviderChange])

  const goPrev = useCallback(() => {
    if (!provider || entries.length === 0) return
    if (safeItemIndex > 0) {
      setItemIndex(safeItemIndex - 1)
      return
    }
    startAtLastRef.current = true
    const prevIdx = (safeProviderIndex - 1 + entries.length) % entries.length
    onProviderChange(prevIdx)
  }, [provider, entries.length, safeItemIndex, safeProviderIndex, onProviderChange])

  // Body scroll lock & keyboard shortcuts
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowRight') {
        goNext()
      } else if (e.key === 'ArrowLeft') {
        goPrev()
      } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        setPaused((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, goNext, goPrev])

  // Sync video pause/play state
  useEffect(() => {
    const vid = videoRef.current
    if (!vid || !activeItem || activeItem.type !== 'video') return
    if (paused) {
      vid.pause()
    } else {
      vid.play().catch(() => {})
    }
  }, [paused, activeItem])

  // Image auto-advance timer with requestAnimationFrame
  useEffect(() => {
    if (!activeItem || activeItem.type !== 'image' || paused) {
      lastTickRef.current = null
      return
    }

    const durationMs = Math.max(1, activeItem.duration || imageDurationSec) * 1000
    let rafId = 0

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now
      }
      const delta = now - lastTickRef.current
      lastTickRef.current = now
      elapsedMsRef.current += delta

      const pct = Math.min(100, (elapsedMsRef.current / durationMs) * 100)
      setProgress(pct)

      if (elapsedMsRef.current >= durationMs) {
        goNext()
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [activeItem, paused, imageDurationSec, goNext])

  const handleVideoTimeUpdate = () => {
    const vid = videoRef.current
    if (!vid || !activeItem || activeItem.type !== 'video') return

    const capSec = Math.max(1, Math.min(videoMaxDurationSec, activeItem.duration || videoMaxDurationSec))
    const rawDuration = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : capSec
    const effectiveDuration = Math.min(rawDuration, capSec)
    const pct = Math.min(100, (vid.currentTime / effectiveDuration) * 100)
    setProgress(pct)

    if (vid.currentTime >= capSec) {
      vid.pause()
      goNext()
    }
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current
    const endX = e.changedTouches[0]?.clientX ?? null
    touchStartXRef.current = null
    if (startX === null || endX === null) return

    const deltaX = endX - startX
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return

    if (deltaX < 0) {
      goNext()
    } else {
      goPrev()
    }
  }

  if (!provider || !activeItem || typeof document === 'undefined') {
    return null
  }

  const bgPreview = activeItem.type === 'video' ? activeItem.thumb || provider.image : activeItem.src
  const showArrows = entries.length > 1 || items.length > 1

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-80 flex items-center justify-center bg-black/85 backdrop-blur-sm',
        `mood-${provider.slug}`,
        `mood-modal-${provider.slug}`
      )}
      role="dialog"
      aria-modal="true"
      aria-label={`Estados de ${provider.name}`}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Desktop previous chevron outside story frame */}
      {showArrows && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            goPrev()
          }}
          aria-label="Anterior"
          className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 z-10 h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 cursor-pointer"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="text-lg" />
        </button>
      )}

      {/* Centered vertical story frame */}
      <div
        className="relative h-[82vh] max-h-[760px] w-[92vw] max-w-[420px] overflow-hidden rounded-md bg-(--brand-bg-dark) shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient blurred backdrop */}
        {bgPreview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bgPreview}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
          />
        )}

        {/* Active media (object-contain so faces/watermarks never crop) */}
        <div className="relative z-1 flex h-full w-full items-center justify-center">
          {activeItem.type === 'video' ? (
            <video
              key={`${provider.providerId}-${safeItemIndex}-${activeItem.src}`}
              ref={videoRef}
              src={activeItem.src}
              poster={activeItem.thumb ?? undefined}
              autoPlay
              playsInline
              muted={muted}
              onTimeUpdate={handleVideoTimeUpdate}
              onEnded={goNext}
              className="h-full w-full object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${provider.providerId}-${safeItemIndex}-${activeItem.src}`}
              src={activeItem.src}
              alt={`${provider.name} estado ${safeItemIndex + 1}`}
              className="h-full w-full object-contain select-none"
            />
          )}
        </div>

        {/* Left / Right tap navigation zones */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Estado anterior"
          className="absolute inset-y-16 left-0 z-2 w-1/3 cursor-pointer bg-transparent"
        />
        <button
          type="button"
          onClick={goNext}
          aria-label="Siguiente estado"
          className="absolute inset-y-16 right-0 z-2 w-1/3 cursor-pointer bg-transparent"
        />

        {/* Top header overlay */}
        <div className="absolute inset-x-0 top-0 z-3 flex items-center justify-between gap-2 bg-linear-to-b from-black/80 via-black/45 to-transparent px-3 pt-3 pb-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 rounded-full bg-white p-0.5">
              {provider.image ? (
                <Image
                  src={provider.image}
                  alt={provider.name}
                  width={36}
                  height={36}
                  sizes="40px"
                  quality={75}
                  className="h-full w-full rounded-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-(--brand-bg-dark) text-xs font-semibold text-white">
                  {provider.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-white">
                {provider.name}
              </p>
              {provider.location && (
                <p className="truncate text-[11px] font-light text-white/75">
                  {provider.location}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href={`/modelo/${provider.slug}`}
              onClick={onClose}
              className="rounded-full bg-(--brand-cta) px-3 py-1 text-[11px] font-medium text-white transition hover:bg-(--brand-cta-hover) whitespace-nowrap"
            >
              Ver perfil
            </Link>

            {activeItem.type === 'video' && (
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Activar sonido' : 'Silenciar'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs text-white transition hover:bg-white/25 cursor-pointer"
              >
                <FontAwesomeIcon icon={muted ? faVolumeXmark : faVolumeHigh} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setPaused((prev) => !prev)}
              aria-label={paused ? 'Reanudar' : 'Pausar'}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs text-white transition hover:bg-white/25 cursor-pointer"
            >
              <FontAwesomeIcon icon={paused ? faPlay : faPause} />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-sm text-white transition hover:bg-white/25 cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        </div>

        {/* Bottom expanding pill-dots pagination (matches Hero & FeaturedProviders) */}
        <div
          className="absolute inset-x-0 bottom-0 z-3 flex items-center justify-center gap-1 bg-linear-to-t from-black/80 via-black/40 to-transparent px-4 pt-6 pb-3"
          role="tablist"
          aria-label={`Estados de ${provider.name}`}
        >
          {items.map((item, i) => {
            const isActive = i === safeItemIndex
            const isCompleted = i < safeItemIndex
            return (
              <button
                key={`${provider.providerId}-${i}-${item.src}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ver estado ${i + 1} de ${items.length}`}
                onClick={() => setItemIndex(i)}
                className="flex items-center justify-center p-1.5 cursor-pointer"
              >
                <span
                  className={cn(
                    'relative block h-2 overflow-hidden rounded-full transition-all duration-300 ease-out',
                    isActive
                      ? 'w-7 bg-white/30 shadow-sm'
                      : isCompleted
                        ? 'w-2 bg-(--brand-accent)/85'
                        : 'w-2 bg-white/45 hover:bg-white/75'
                  )}
                >
                  {isActive && (
                    <span
                      className="block h-full rounded-full bg-(--brand-accent)"
                      style={{ width: `${progress}%` }}
                    />
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Desktop next chevron outside story frame */}
      {showArrows && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            goNext()
          }}
          aria-label="Siguiente"
          className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 z-10 h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 cursor-pointer"
        >
          <FontAwesomeIcon icon={faChevronRight} className="text-lg" />
        </button>
      )}
    </div>,
    document.body
  )
}
