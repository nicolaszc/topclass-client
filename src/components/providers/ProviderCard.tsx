'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Provider, type ProviderAvailability } from '@/interfaces/provider'
import Image from 'next/image'
import { cn, formatPrice } from '@/lib/utils'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTag, faLocationDot, faShare, faCircle } from '@fortawesome/free-solid-svg-icons'
import { faWhatsappSquare, faXTwitter, faTelegram, faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { getRankIcon } from '@/lib/rank'
import { useUI } from '@/context/UIContext'

type CardActionTab = 'location' | 'price' | 'share'

interface Props {
  provider: Provider
  featured?: boolean
  background ?: boolean
}

const SHARE_BASE_URL = 'https://trans.topclassclub.com'

const AVAILABILITY_META: Record<ProviderAvailability, { label: string; colorClass: string }> = {
  green: { label: 'Disponible', colorClass: 'text-[#25D366]' },
  orange: { label: 'Disponibilidad media', colorClass: 'text-orange-500' },
  red: { label: 'No disponible', colorClass: 'text-red-500' },
}

export default function ProviderCard({ provider, featured = false, background = true }: Props) {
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
    image,
    //featured: isFeatured,
    rank = 0,
  } = provider

  const icon = getRankIcon(rank)
  const availabilityMeta = availability ? AVAILABILITY_META[availability] : null
  const cleanPhone = phone?.replace(/\D/g, '')
  const whatsappContactUrl = cleanPhone
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(`Hola ${name}, ¿cómo estás? me podrías contar de tu servicio porfavor`)}`
    : null

  const shareUrl = `${SHARE_BASE_URL}/providers/${slug}`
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
        <article className="hover:scale-[1.025] transition-all duration-500 cursor-pointer text-center isolate">
          <Link href={`/providers/${slug}`}>
          
            <div className="relative flex justify-center theme-shadow transition-all duration-500 cursor-pointer">
              <div className="relative w-25 h-25 rounded-full bg-white dark:bg-white p-1.25">
                {image ? (
                  <Image
                    src={image}
                    alt={name}
                    width={90}
                    height={90}
                    unoptimized
                    className="h-22.5 w-22.5 rounded-full object-cover mask-radial-at-top-left mask-radial-[40px]"
                  />
                ) : (
                  <div className="h-22.5 w-22.5 rounded-full bg-gray-200/60 dark:bg-gray-200/10 text-(--text-secondary-ligth-color) flex items-center justify-center text-4xl font-semibold">
                    {name.charAt(0)}
                  </div>
                )} 
                
                <span
                  className="rounded-full w-7 h-7 flex justify-center items-center text-lg font-medium leading-1 tracking-1 text-(--text-secondary-ligth-color) dark:text-[#041926] bg-white dark:bg-white absolute right-0 bottom-0"
                >
                  +
                </span>               
              </div>
            </div>
            <p className="text-xs font-thin text-white mt-4">{name}</p>

          </Link>
        </article>
      ):(    
        <article
          className="relative theme-card theme-shadow overflow-hidden isolate bg-[#eb0063]"
          onMouseLeave={() => setActiveTab('location')}
        >
          <Link href={`/providers/${slug}`} className="block">
            {image ? (
              <Image
                src={image}
                alt={name}
                width={48}
                height={48}
                unoptimized
                className="h-auto w-full aspect-3/4 object-cover hover:mix-blend-luminosity"
              />
            ) : (
              <div className="h-auto w-full aspect-3/4 bg-(--bg-d) flex items-center justify-center text-lg font-semibold text-(--primary-d)">
                {name.charAt(0)}
              </div>
            )}
          </Link>

          {availabilityMeta && (
            <span
              title={availabilityMeta.label}
              aria-label={availabilityMeta.label}
              className="absolute top-2 right-2 size-[15px] flex items-center justify-center rounded-full bg-white/30 backdrop-blur-sm pointer-events-none"
            >
              <FontAwesomeIcon
                icon={faCircle}
                className={cn('text-[11px] block', availabilityMeta.colorClass)}
              />
            </span>
          )}

          <div
            className={cn(
              "absolute backdrop-blur-sm w-full bottom-0 flex justify-center items-center p-4 text-white flex-col pointer-events-none",
              image ? "bg-(--bg-d)/30" : "bg-white/10"
            )}
          >
            {whatsappContactUrl ? (
              <a
                href={whatsappContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto"
              >
                <h3 className="font-medium text-lg flex justify-center items-center">
                  <span className="rounded-full bg-white flex justify-center items-center h-6.25 w-6.25 me-1 border-4 border-green-500">
                    <FontAwesomeIcon icon={faWhatsappSquare} className="text-xl overflow-hidden text-green-500" />
                  </span>{' '}
                  {name}
                </h3>
              </a>
            ) : (
              <Link href={`/providers/${slug}`} className="pointer-events-auto">
                <h3 className="font-medium text-lg flex justify-center items-center">
                  <span className="rounded-full bg-white flex justify-center items-center h-6.25 w-6.25 me-1 border-4 border-green-500">
                    <FontAwesomeIcon icon={faWhatsappSquare} className="text-xl overflow-hidden text-green-500" />
                  </span>{' '}
                  {name}
                </h3>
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
                className="rounded-l-full ps-3 pe-2.5 flex justify-center items-center text-xs font-light h-6.75 cursor-pointer bg-white/25 hover:bg-black/25 transition-colors duration-200"
              >
                <FontAwesomeIcon icon={faLocationDot} className="text-base shrink-0 pointer-events-none" />
                <span
                  className={cn(
                    'grid transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none',
                    activeTab === 'location' ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0'
                  )}
                >
                  <span className="overflow-hidden min-w-0">
                    <span className="block pl-1.5 whitespace-nowrap">{location}</span>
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
                    'px-2.5 flex justify-center items-center text-xs font-light h-6.75 ms-px cursor-pointer transition-colors duration-200',
                    activeTab === 'price' ? 'bg-black/25' : 'bg-white/25 hover:bg-black/25'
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
                  activeTab === 'share' ? 'bg-black/25' : 'bg-white/25 hover:bg-black/25'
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
