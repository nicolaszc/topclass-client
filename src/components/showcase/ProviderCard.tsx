'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Provider, type ProviderAvailability } from '@/interfaces/provider'
import Image from 'next/image'
import { cn, formatPrice } from '@/lib/utils'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTag, faLocationDot, faShare, faCircle } from '@fortawesome/free-solid-svg-icons'
import { faXTwitter, faTelegram, faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { getRankIcon } from '@/lib/rank'
import { useUI } from '@/context/UIContext'

type CardActionTab = 'location' | 'price' | 'share'

interface Props {
  provider: Provider
  featured?: boolean
  background ?: boolean
  priority?: boolean
  onMoodClick?: () => void
}

const SHARE_BASE_URL = 'https://trans.topclassclub.com'

const AVAILABILITY_META: Record<ProviderAvailability, { label: string; colorClass: string }> = {
  green: { label: 'Disponible', colorClass: 'text-[#25D366]' },
  orange: { label: 'Disponibilidad media', colorClass: 'text-orange-500' },
  red: { label: 'No disponible', colorClass: 'text-red-500' },
}

export default function ProviderCard({ provider, featured = false, background = true, priority = false, onMoodClick }: Props) {
  const [activeTab, setActiveTab] = useState<CardActionTab>('location')
  const { actions } = useUI()

  const {
    slug,
    name,
    title,
    location,
    lat,
    lng,
    phone,
    availability,
    services,
    priceFrom: price,
    salePrice,
    hasOffer,
    image,
    //featured: isFeatured,
    rank = 0,
  } = provider

  const showOfferBadge = Boolean(
    hasOffer || (salePrice && price && salePrice < price)
  )

  const icon = getRankIcon(rank)
  const availabilityMeta = availability ? AVAILABILITY_META[availability] : null
  const cleanPhone = phone?.replace(/\D/g, '')
  const whatsappContactUrl = cleanPhone
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(`Hola ${name}, ¿cómo estás? me podrías contar de tu servicio porfavor`)}`
    : null

  const shareUrl = `${SHARE_BASE_URL}/modelo/${slug}`
  const shareText = `Conoce a ${name} en TopClass 👀`
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`

  const handleOpenMap = () => {
    setActiveTab('location')
    actions.openMapModal({
      lat,
      lng,
      location,
      title: name,
    })
  }

  return (
    <>
      {featured?(
        <article className={cn('hover:scale-[1.05] transition-all duration-500 cursor-pointer text-center isolate', `mood-card-${slug}`)}>
          {(() => {
            const inner = (
              <>
                <div className="relative flex justify-center theme-shadow transition-all duration-500 cursor-pointer">
                  <div className="relative w-25 h-25 rounded-full bg-white dark:bg-white p-1.25">
                    {image ? (
                      <Image
                        src={image}
                        alt={name}
                        width={90}
                        height={90}
                        sizes="90px"
                        quality={75}
                        className="h-22.5 w-22.5 rounded-full object-cover mask-radial-at-top-left mask-radial-[40px]"
                      />
                    ) : (
                    <div className="h-22.5 w-22.5 rounded-full bg-gray-200/60 dark:bg-gray-200/10 text-(--brand-text-dark) flex items-center justify-center text-4xl font-semibold">
                      {name.charAt(0)}
                    </div>
                  )}

                  <span
                    className="rounded-full w-7 h-7 flex justify-center items-center text-lg font-medium leading-1 tracking-1 text-(--brand-bg-dark) bg-white absolute right-0 bottom-0"
                  >
                      +
                    </span>
                  </div>
                </div>
                <p className="text-xs leading-4 h-8 line-clamp-2 font-thin text-white mt-4">{name}</p>
              </>
            )

            if (onMoodClick) {
              return (
                <button
                  type="button"
                  onClick={onMoodClick}
                  className="w-full cursor-pointer text-center"
                >
                  {inner}
                </button>
              )
            }

            return <Link href={`/modelo/${slug}`}>{inner}</Link>
          })()}
        </article>
      ):(    
        <article
          className={cn('relative theme-card theme-shadow overflow-hidden isolate bg-(--brand-cta)', `card-${slug}`)}
          onMouseLeave={() => setActiveTab('location')}
        >
          <Link href={`/modelo/${slug}`} className="block">
            {image ? (
              <Image
                src={image}
                alt={name}
                width={300}
                height={400}
                priority={priority}
                fetchPriority={priority ? 'high' : undefined}
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 20vw"
                quality={75}
                className="h-auto w-full aspect-3/4 object-cover transition-all duration-300 hover:mix-blend-luminosity hover:grayscale"
              />
            ) : (
              <div className="h-auto w-full aspect-3/4 bg-(--brand-bg-dark) flex items-center justify-center text-lg font-semibold text-(--brand-cta)">
                {name.charAt(0)}
              </div>
            )}
          </Link>

          {showOfferBadge && (
            <span className="absolute top-2 left-2 z-10 rounded-full bg-(--brand-accent) px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-(--brand-bg-dark) dark:text-white shadow-sm pointer-events-none leading-tight">
              Sale
            </span>
          )}

          {availabilityMeta && (
            <span
              role="img"
              title={availabilityMeta.label}
              aria-label={availabilityMeta.label}
              className="absolute top-2 right-2 size-3 flex items-center justify-center rounded-full bg-white/30 backdrop-blur-sm pointer-events-none"
            >
              <FontAwesomeIcon
                icon={faCircle}
                className={cn('text-[8px] block', availabilityMeta.colorClass)}
              />
            </span>
          )}

          <div
            className={cn(
              "absolute backdrop-blur-sm w-full bottom-0 flex justify-center items-center py-4 px-2 text-white flex-col pointer-events-none",
              image ? "bg-linear-to-b card-body-gradient" : "bg-white/10"
            )}
          >
            {whatsappContactUrl ? (
              <a
                href={whatsappContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full pointer-events-auto hover:scale-[1.05] transition-all duration-500"
              >
                <h2 className="font-normal text-sm md:text-base flex justify-center items-center whitespace-nowrap">
                  <FontAwesomeIcon icon={faWhatsapp} className="text-xl text-[#25D366] md:me-1" />
                  {name}
                </h2>
              </a>
            ) : (
              <Link href={`/modelo/${slug}`} className="pointer-events-auto hover:scale-[1.05] transition-all duration-500">
                <h2 className="font-normal text-lg flex justify-center items-center">
                  <FontAwesomeIcon icon={faWhatsapp} className="text-xl text-white me-1" />
                  {name}
                </h2>
              </Link>
            )}

            <div className="w-full flex justify-center items-center mt-2 pointer-events-auto">
              {/* Location / Map trigger */}
              <button
                type="button"
                onMouseEnter={() => setActiveTab('location')}
                onFocus={() => setActiveTab('location')}
                onClick={handleOpenMap}
                aria-label={`Ver ubicación de ${name} en ${location}`}
                className="rounded-l-full ps-3 pe-2.5 flex justify-center items-center text-xs font-light h-6.75 cursor-pointer bg-neutral-950/30 hover:bg-neutral-950/30 transition-colors duration-200"
              >
                <FontAwesomeIcon icon={faLocationDot} className="text-base shrink-0 pointer-events-none" />
                <span
                  className={cn(
                    'grid transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none',
                    activeTab === 'location' ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0'
                  )}
                >
                  <span className="overflow-hidden min-w-0">
                    <span className="block pl-1 whitespace-nowrap">{location}</span>
                  </span>
                </span>
              </button>

              {/* Price */}
              {price && (
                <button
                  type="button"
                  onMouseEnter={() => setActiveTab('price')}
                  onFocus={() => setActiveTab('price')}
                  onClick={() => setActiveTab('price')}
                  aria-label={`Precio de ${name}: $${formatPrice(price)} por hora`}
                  className={cn(
                    'px-2.5 hidden md:flex justify-center items-center text-xs font-light h-6.75 ms-px cursor-pointer transition-colors duration-200',
                    activeTab === 'price' ? 'bg-neutral-950/30' : 'bg-neutral-950/30 hover:bg-neutral-950/30'
                  )}
                >
                  <FontAwesomeIcon icon={faTag} className="text-sm shrink-0 pointer-events-none" />
                  <span
                    className={cn(
                      'grid transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none',
                      activeTab === 'price' ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0'
                    )}
                  >
                    <span className="overflow-hidden min-w-0">
                      <span className="block pl-1.5 whitespace-nowrap">${formatPrice(price)}/hr</span>
                    </span>
                  </span>
                </button>
              )}

              {/* Share */}
              <div
                onMouseEnter={() => setActiveTab('share')}
                onClick={() => setActiveTab('share')}
                role="group"
                aria-label={`Compartir perfil de ${name}`}
                className={cn(
                  'rounded-r-full ps-2.5 pe-3 flex justify-center items-center text-xs font-light h-6.75 ms-px cursor-pointer transition-colors duration-200',
                  activeTab === 'share' ? 'bg-neutral-950/30' : 'bg-neutral-950/30 hover:bg-neutral-950/30'
                )}
              >
                <FontAwesomeIcon icon={faShare} className="text-base shrink-0 pointer-events-none" />
                <span
                  className={cn(
                    'grid transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    activeTab === 'share' ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0'
                  )}
                >
                  <span className="overflow-hidden min-w-0">
                    <span className="flex items-center gap-2 pl-2 whitespace-nowrap">
                      <a
                        href={xShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Compartir a ${name} en X`}
                        onFocus={() => setActiveTab('share')}
                        onClick={(e) => e.stopPropagation()}
                        className="text-white opacity-70 hover:opacity-100 transition-opacity"
                      >
                        <FontAwesomeIcon icon={faXTwitter} className="text-sm pointer-events-none" />
                      </a>
                      <a
                        href={telegramShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Compartir a ${name} en Telegram`}
                        onFocus={() => setActiveTab('share')}
                        onClick={(e) => e.stopPropagation()}
                        className="text-white opacity-70 hover:opacity-100 transition-opacity"
                      >
                        <FontAwesomeIcon icon={faTelegram} className="text-base pointer-events-none" />
                      </a>
                      <a
                        href={whatsappShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Compartir a ${name} en WhatsApp`}
                        onFocus={() => setActiveTab('share')}
                        onClick={(e) => e.stopPropagation()}
                        className="text-white opacity-70 hover:opacity-100 transition-opacity"
                      >
                        <FontAwesomeIcon icon={faWhatsapp} className="text-base pointer-events-none" />
                      </a>
                    </span>
                  </span>
                </span>
              </div>
            </div>
          </div>
        </article>     
      )}
   
    </>
  )
}
