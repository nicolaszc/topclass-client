'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'framer-motion'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheck,
  faClock,
  faImage,
  faLock,
  faPause,
  faPlay,
  faVideo,
} from '@fortawesome/free-solid-svg-icons'
import type { ProviderMediaBuckets } from '@/interfaces/media'
import { useCart } from '@/context/CartContext'
import { useSiteConfig } from '@/context/SiteConfigContext'
import MediaCounter from '@/components/ui/MediaCounter'
import type { LightboxMediaItem } from '@/components/ui/MediaLightbox'
import { FILTER_ITEM_MOTION } from '@/lib/uiMotion'
import { cn, formatPrice } from '@/lib/utils'

const MediaLightbox = dynamic(() => import('@/components/ui/MediaLightbox'), {
  ssr: false,
})

interface Props {
  media: ProviderMediaBuckets
  providerId: number
  providerSlug: string
  providerName: string
  providerImage?: string | null
  onLayoutChange?: () => void
}

type MediaTab = 'gallery' | 'content'
type MediaFilter = 'all' | 'image' | 'video'

interface LightboxState {
  tab: MediaTab
  index: number
}

export default function ProviderMediaTabs({
  media,
  providerId,
  providerSlug,
  providerName,
  providerImage = null,
  onLayoutChange,
}: Props) {
  const { addContentItem, hasProduct } = useCart()
  const { failover } = useSiteConfig()
  const commerceDisabled = Boolean(failover?.commerceDisabled)
  const [activeTab, setActiveTab] = useState<MediaTab>('gallery')
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all')
  const [contentFilter, setContentFilter] = useState<MediaFilter>('all')
  const [lightboxState, setLightboxState] = useState<LightboxState | null>(null)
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

  const privateImageCount = useMemo(
    () => privateItems.filter((item) => item.type !== 'video').length,
    [privateItems]
  )
  const privateVideoCount = useMemo(
    () => privateItems.filter((item) => item.type === 'video').length,
    [privateItems]
  )

  const filteredPublic = useMemo(() => {
    if (mediaFilter === 'all') return publicItems
    return publicItems.filter((item) => item.type === mediaFilter)
  }, [publicItems, mediaFilter])

  const filteredPrivate = useMemo(() => {
    if (contentFilter === 'all') return privateItems
    return privateItems.filter((item) => item.type === contentFilter)
  }, [privateItems, contentFilter])

  const lightboxItems = useMemo<LightboxMediaItem[]>(() => {
    if (!lightboxState) return []
    if (lightboxState.tab === 'gallery') {
      return filteredPublic
    }
    return filteredPrivate.map((item) => ({
      src:
        item.type === 'video' && item.preview
          ? item.preview
          : item.thumb || item.preview || '',
      thumb: item.thumb,
      type: item.type === 'video' && item.preview ? 'video' : 'image',
      title: item.title,
    }))
  }, [lightboxState, filteredPublic, filteredPrivate])

  useEffect(() => {
    if (!onLayoutChange) return
    const raf = window.requestAnimationFrame(() => {
      onLayoutChange()
    })
    const settled = window.setTimeout(() => {
      onLayoutChange()
    }, 380)
    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(settled)
    }
  }, [activeTab, mediaFilter, contentFilter, publicItems.length, privateItems.length, onLayoutChange])

  const handleTabChange = (tab: MediaTab) => {
    setLightboxState(null)
    setActiveTab(tab)
  }

  const toggleFilter = (type: 'image' | 'video') => {
    setLightboxState(null)
    setMediaFilter((prev) => (prev === type ? 'all' : type))
  }

  const toggleContentFilter = (type: 'image' | 'video') => {
    setLightboxState(null)
    setContentFilter((prev) => (prev === type ? 'all' : type))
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

  const openContentLightbox = (productId: number, idx: number) => {
    pausePreview(productId)
    setLightboxState({ tab: 'content', index: idx })
  }

  return (
    <div className="w-full">
      {/* Tabs & filter counters bar */}
      <div className="mb-0 flex items-end justify-between gap-2 px-4">
        <div className="flex items-end gap-1.5" role="tablist" aria-label="Medios del perfil">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'gallery'}
            onClick={() => handleTabChange('gallery')}
            className={cn(
              'rounded-t-md px-5 py-2.5 text-sm font-medium transition cursor-pointer',
              activeTab === 'gallery'
                ? 'bg-(--brand-glass-bg) text-white'
                : 'bg-white/5 text-white/70 hover:bg-(--brand-glass-hover-bg) hover:text-white'
            )}
          >
            Galería
          </button>

          {privateItems.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'content'}
              onClick={() => handleTabChange('content')}
              className={cn(
                'flex items-center gap-1.5 rounded-t-md px-5 py-2.5 text-sm font-medium transition cursor-pointer',
                activeTab === 'content'
                  ? 'bg-(--brand-glass-bg) text-white'
                  : 'bg-white/5 text-white/70 hover:bg-(--brand-glass-hover-bg) hover:text-white'
              )}
            >
              Contenido
              <FontAwesomeIcon icon={faLock} className="text-xs opacity-80" />
            </button>
          )}
        </div>

        {/* Counters */}
        {activeTab === 'gallery' ? (
          <MediaCounter
            imageCount={imageCount}
            videoCount={videoCount}
            activeFilter={mediaFilter}
            onToggleFilter={toggleFilter}
            className="pb-1.5"
          />
        ) : (
          <MediaCounter
            imageCount={privateImageCount}
            videoCount={privateVideoCount}
            activeFilter={contentFilter}
            onToggleFilter={toggleContentFilter}
            className="pb-1.5"
          />
        )}
      </div>

      {/* Gallery Tab */}
      {activeTab === 'gallery' && (
        <div>
          {filteredPublic.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md bg-(--brand-glass-bg) px-6 py-12 text-center text-sm text-white/60">
              {publicItems.length === 0
                ? 'Este perfil aún no tiene fotos ni videos públicos.'
                : 'No hay archivos para el filtro seleccionado.'}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-0 overflow-hidden rounded-t-md rounded-bl-md">
              <AnimatePresence mode="popLayout">
                {filteredPublic.map((item, idx) => {
                  const isVideo = item.type === 'video'
                  const previewSrc = item.thumb || (isVideo ? null : item.src)
                  const isLast = idx === filteredPublic.length - 1

                  return (
                    <motion.div
                      key={item.src}
                      {...FILTER_ITEM_MOTION}
                      onLayoutAnimationComplete={() => onLayoutChange?.()}
                      className={cn(isLast && 'rounded-br-md overflow-hidden')}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxState({ tab: 'gallery', index: idx })}
                        aria-label={isVideo ? `Ver video ${idx + 1} de ${providerName}` : `Ver foto ${idx + 1} de ${providerName}`}
                        className="group relative aspect-3/4 w-full overflow-hidden bg-(--brand-cta) isolate cursor-pointer block"
                      >
                        {previewSrc ? (
                          <Image
                            src={previewSrc}
                            alt={item.title || `${providerName} ${idx + 1}`}
                            width={300}
                            height={400}
                            sizes="(max-width: 768px) 50vw, 20vw"
                            quality={75}
                            className="h-full w-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:mix-blend-luminosity group-hover:grayscale"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-(--brand-bg-dark) text-white/70">
                            <FontAwesomeIcon icon={faPlay} className="text-3xl" />
                          </div>
                        )}

                        <span className="pointer-events-none absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-xs text-white backdrop-blur-xs">
                          <FontAwesomeIcon icon={isVideo ? faVideo : faImage} />
                        </span>
                      </button>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      {/* Private Content Tab */}
      {activeTab === 'content' && privateItems.length > 0 && (
        filteredPrivate.length === 0 ? (
          <div className="flex min-h-48 items-center justify-center rounded-md bg-(--brand-glass-bg) px-6 py-12 text-center text-sm text-white/60">
            No hay contenido para el filtro seleccionado.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-0 overflow-hidden rounded-t-md rounded-bl-md">
            <AnimatePresence mode="popLayout">
              {filteredPrivate.map((item, idx) => {
                const isPlaying = playingPreviewId === item.productId
                const isLast = idx === filteredPrivate.length - 1

                return (
                  <motion.div
                    key={item.productId}
                    {...FILTER_ITEM_MOTION}
                    onLayoutAnimationComplete={() => onLayoutChange?.()}
                    className={cn(isLast && 'rounded-br-md overflow-hidden')}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`Ver ${item.title}`}
                      onClick={() => openContentLightbox(item.productId, idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          openContentLightbox(item.productId, idx)
                        }
                      }}
                      className="group relative aspect-3/4 overflow-hidden bg-(--brand-cta) isolate cursor-pointer"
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
                          className="h-full w-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:mix-blend-luminosity group-hover:grayscale"
                        />
                      ) : item.thumb ? (
                        <Image
                          src={item.thumb}
                          alt={item.title}
                          width={300}
                          height={400}
                          sizes="(max-width: 768px) 50vw, 20vw"
                          quality={75}
                          className="h-full w-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:mix-blend-luminosity group-hover:grayscale"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-(--brand-bg-dark) text-white/40">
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
                        {commerceDisabled ? (
                          <span className="mt-1.5 inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-[10px] font-medium text-white/85">
                            Compras en mantenimiento
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              addContentItem({
                                providerId,
                                providerSlug,
                                providerName,
                                providerImage,
                                productId: item.productId,
                                title: item.title,
                                price: item.price,
                                thumb: item.thumb,
                              })
                            }}
                            className="pointer-events-auto mt-1.5 inline-flex items-center gap-1 rounded-full bg-(--brand-accent) px-3 py-1 text-[11px] font-semibold text-(--brand-bg-dark) dark:text-white transition hover:brightness-110 cursor-pointer"
                          >
                            {hasProduct(item.productId) ? (
                              <>
                                <FontAwesomeIcon icon={faCheck} className="text-[10px]" />
                                <span>En carrito</span>
                              </>
                            ) : (
                              <span>+ CLP$ {formatPrice(item.price)}</span>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )
      )}

      {/* Full-size watermarked lightbox modal */}
      {lightboxState !== null && (
        <MediaLightbox
          items={lightboxItems}
          initialIndex={lightboxState.index}
          onClose={() => setLightboxState(null)}
        />
      )}
    </div>
  )
}
