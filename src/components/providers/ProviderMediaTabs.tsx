'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faClock,
  faImage,
  faLock,
  faPause,
  faPlay,
  faVideo,
} from '@fortawesome/free-solid-svg-icons'
import type { ProviderMediaBuckets } from '@/interfaces/media'
import MediaLightbox from '@/components/ui/MediaLightbox'
import { cn, formatPrice } from '@/lib/utils'

interface Props {
  media: ProviderMediaBuckets
  providerName: string
  onLayoutChange?: () => void
}

type MediaTab = 'gallery' | 'content'
type MediaFilter = 'all' | 'image' | 'video'

export default function ProviderMediaTabs({
  media,
  providerName,
  onLayoutChange,
}: Props) {
  const [activeTab, setActiveTab] = useState<MediaTab>('gallery')
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [playingPreviewId, setPlayingPreviewId] = useState<number | null>(null)
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map())

  const publicItems = useMemo(() => media?.public ?? [], [media])
  const privateItems = useMemo(() => media?.private ?? [], [media])

  const imageCount = useMemo(
    () => publicItems.filter((item) => item.type !== 'video').length,
    [publicItems]
  )
  const videoCount = useMemo(
    () => publicItems.filter((item) => item.type === 'video').length,
    [publicItems]
  )

  const filteredPublic = useMemo(() => {
    if (mediaFilter === 'all') return publicItems
    return publicItems.filter((item) => item.type === mediaFilter)
  }, [publicItems, mediaFilter])

  useEffect(() => {
    if (!onLayoutChange) return
    const raf = window.requestAnimationFrame(() => {
      onLayoutChange()
    })
    return () => window.cancelAnimationFrame(raf)
  }, [activeTab, mediaFilter, publicItems.length, privateItems.length, onLayoutChange])

  const toggleFilter = (type: 'image' | 'video') => {
    setLightboxIndex(null)
    setMediaFilter((prev) => (prev === type ? 'all' : type))
  }

  const playPreview = (productId: number) => {
    videoRefs.current.forEach((el, id) => {
      if (id !== productId) {
        el.pause()
      }
    })
    const vid = videoRefs.current.get(productId)
    if (vid) {
      vid.play().catch(() => {})
      setPlayingPreviewId(productId)
    }
  }

  const pausePreview = (productId: number) => {
    const vid = videoRefs.current.get(productId)
    if (vid) {
      vid.pause()
    }
    setPlayingPreviewId((prev) => (prev === productId ? null : prev))
  }

  return (
    <div className="w-full">
      {/* Tabs & filter counters bar */}
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/15 pb-2">
        <div className="flex items-center gap-2" role="tablist" aria-label="Medios del perfil">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'gallery'}
            onClick={() => setActiveTab('gallery')}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition cursor-pointer',
              activeTab === 'gallery'
                ? 'bg-white text-[#041926]'
                : 'text-white/75 hover:bg-white/10 hover:text-white'
            )}
          >
            Galería
          </button>

          {privateItems.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'content'}
              onClick={() => setActiveTab('content')}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition cursor-pointer',
                activeTab === 'content'
                  ? 'bg-white text-[#041926]'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              )}
            >
              Contenido
              <FontAwesomeIcon icon={faLock} className="text-xs opacity-80" />
            </button>
          )}
        </div>

        {/* Counters */}
        {activeTab === 'gallery' ? (
          <div className="flex items-center gap-1 text-xs">
            {imageCount > 0 && (
              <button
                type="button"
                onClick={() => toggleFilter('image')}
                aria-pressed={mediaFilter === 'image'}
                aria-label={`Filtrar fotos (${imageCount})`}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-2.5 py-1 transition cursor-pointer',
                  mediaFilter === 'image'
                    ? 'bg-(--highlight-d)/25 text-(--highlight-d)'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <FontAwesomeIcon icon={faImage} />
                <span>{imageCount}</span>
              </button>
            )}
            {videoCount > 0 && (
              <button
                type="button"
                onClick={() => toggleFilter('video')}
                aria-pressed={mediaFilter === 'video'}
                aria-label={`Filtrar videos (${videoCount})`}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-2.5 py-1 transition cursor-pointer',
                  mediaFilter === 'video'
                    ? 'bg-(--highlight-d)/25 text-(--highlight-d)'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <FontAwesomeIcon icon={faVideo} />
                <span>{videoCount}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-white/75">
            <FontAwesomeIcon icon={faVideo} />
            <span>{privateItems.length}</span>
          </div>
        )}
      </div>

      {/* Gallery Tab */}
      {activeTab === 'gallery' && (
        <div>
          {filteredPublic.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 py-12 text-center text-sm text-white/60">
              {publicItems.length === 0
                ? 'Este perfil aún no tiene fotos ni videos públicos.'
                : 'No hay archivos para el filtro seleccionado.'}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
              {filteredPublic.map((item, idx) => {
                const isVideo = item.type === 'video'
                const previewSrc = item.thumb || (isVideo ? null : item.src)

                return (
                  <button
                    key={`${item.src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={isVideo ? `Ver video ${idx + 1} de ${providerName}` : `Ver foto ${idx + 1} de ${providerName}`}
                    className="group relative aspect-3/4 w-full overflow-hidden rounded-lg bg-white/5 cursor-pointer"
                  >
                    {previewSrc ? (
                      <Image
                        src={previewSrc}
                        alt={item.title || `${providerName} ${idx + 1}`}
                        width={300}
                        height={400}
                        unoptimized
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#041926] text-white/70">
                        <FontAwesomeIcon icon={faPlay} className="text-3xl" />
                      </div>
                    )}

                    <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/20" />

                    <span className="pointer-events-none absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-xs text-white backdrop-blur-xs">
                      <FontAwesomeIcon icon={isVideo ? faVideo : faImage} />
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Private Content Tab */}
      {activeTab === 'content' && privateItems.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
          {privateItems.map((item) => {
            const isPlaying = playingPreviewId === item.productId

            return (
              <div
                key={item.productId}
                className="group relative aspect-3/4 overflow-hidden rounded-lg bg-[#041926]"
                onMouseEnter={() => {
                  if (item.preview) playPreview(item.productId)
                }}
                onMouseLeave={() => {
                  if (item.preview) pausePreview(item.productId)
                }}
              >
                {item.preview ? (
                  <video
                    ref={(el) => {
                      if (el) {
                        videoRefs.current.set(item.productId, el)
                      } else {
                        videoRefs.current.delete(item.productId)
                      }
                    }}
                    src={item.preview}
                    poster={item.thumb ?? undefined}
                    muted
                    playsInline
                    loop
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : item.thumb ? (
                  <Image
                    src={item.thumb}
                    alt={item.title}
                    width={300}
                    height={400}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/40">
                    <FontAwesomeIcon icon={faLock} className="text-3xl" />
                  </div>
                )}

                {/* Mobile preview play/pause toggle */}
                {item.preview && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (isPlaying) {
                        pausePreview(item.productId)
                      } else {
                        playPreview(item.productId)
                      }
                    }}
                    aria-label={isPlaying ? 'Pausar vista previa' : 'Reproducir vista previa'}
                    className="absolute top-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs md:hidden cursor-pointer"
                  >
                    <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} className="text-xs" />
                  </button>
                )}

                {/* Footer overlay */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/50 to-transparent p-2.5 text-center text-white">
                  <p className="line-clamp-2 text-xs font-medium leading-tight">{item.title}</p>
                  {item.duration && (
                    <p className="mt-1 flex items-center justify-center gap-1 text-[11px] font-light text-white/80">
                      <FontAwesomeIcon icon={faClock} />
                      <span>{item.duration}</span>
                    </p>
                  )}
                  <span className="mt-1.5 inline-block rounded-full bg-(--highlight-d) px-3 py-1 text-[11px] font-semibold text-[#041926]">
                    + CLP$ {formatPrice(item.price)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full-size watermarked lightbox modal */}
      {lightboxIndex !== null && (
        <MediaLightbox
          items={filteredPublic}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  )
}
