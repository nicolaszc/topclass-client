'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCircle,
  faLocationDot,
  faTag,
} from '@fortawesome/free-solid-svg-icons'
import {
  faFacebookF,
  faInstagram,
  faWhatsapp,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons'
import type {
  Provider,
  ProviderAvailability,
  ProviderServiceOption,
} from '@/interfaces/provider'
import type { ProviderMediaBuckets } from '@/interfaces/media'
import type { ProviderCommentsPayload } from '@/interfaces/comment'
import type { ProviderMoodEntry } from '@/interfaces/home'
import ProviderMediaTabs from '@/components/profile/ProviderMediaTabs'
import ProviderComments from '@/components/profile/ProviderComments'
import ServicePaymentButton from '@/components/profile/ServicePaymentButton'
import ProviderMap from '@/components/ui/ProviderMap'
import RelatedProviders from '@/components/profile/RelatedProviders'
import { useDualStickyColumns } from '@/hooks/useDualStickyColumns'
import { useUI } from '@/context/UIContext'
import { useSiteConfig } from '@/context/SiteConfigContext'
import { getRankIcon } from '@/lib/rank'
import { cn, formatPrice } from '@/lib/utils'

const MoodViewerModal = dynamic(
  () => import('@/components/showcase/MoodViewerModal'),
  { ssr: false }
)

interface Props {
  provider: Provider
  media: ProviderMediaBuckets
  relatedProviders?: Provider[]
  initialComments?: ProviderCommentsPayload | null
  moodEntries?: ProviderMoodEntry[]
  providerMoodIndex?: number | null
  moodImageDurationSec?: number
  moodVideoMaxDurationSec?: number
}

const AVAILABILITY_META: Record<
  ProviderAvailability,
  { label: string; dotClass: string }
> = {
  green: { label: 'Disponible', dotClass: 'text-[#25D366]' },
  orange: { label: 'Disponibilidad media', dotClass: 'text-orange-500' },
  red: { label: 'No disponible', dotClass: 'text-red-500' },
}

export default function ProviderProfile({
  provider,
  media,
  relatedProviders,
  initialComments,
  moodEntries,
  providerMoodIndex = null,
  moodImageDurationSec = 7,
  moodVideoMaxDurationSec = 15,
}: Props) {
  const infoRef = useRef<HTMLDivElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const ctaSentinelRef = useRef<HTMLDivElement>(null)
  const { actions } = useUI()
  const { failover } = useSiteConfig()
  const commerceDisabled = Boolean(failover?.commerceDisabled)

  const [selectedOption, setSelectedOption] =
    useState<ProviderServiceOption | null>(null)
  const [stickyBarVisible, setStickyBarVisible] = useState(false)
  const [activeMoodModalIndex, setActiveMoodModalIndex] = useState<number | null>(null)

  const hasLinkedMood = Boolean(
    providerMoodIndex !== null &&
      providerMoodIndex >= 0 &&
      moodEntries &&
      moodEntries.length > 0
  )

  const { recalculate } = useDualStickyColumns({
    leftRef: infoRef,
    rightRef: mediaRef,
  })

  const {
    id: providerId,
    slug,
    name,
    location,
    lat,
    lng,
    phone,
    phoneFormatted,
    availability,
    priceFrom: price,
    salePrice,
    onlinePayment,
    serviceOptions,
    image,
    description,
    rank = 0,
    profile,
  } = provider

  const rankIcon = getRankIcon(rank)
  const availabilityMeta = availability
    ? AVAILABILITY_META[availability]
    : AVAILABILITY_META.green

  const cleanPhone = phone?.replace(/\D/g, '') ?? ''
  const whatsappUrl = cleanPhone
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
        `Hola ${name}, ¿cómo estás? te vi en /modelo/${slug} y me podrías contar de tu servicio por favor.`
      )}`
    : null

  const effectiveServiceOptions = useMemo<ProviderServiceOption[]>(() => {
    if (commerceDisabled || !onlinePayment || !price || price <= 0) {
      return []
    }
    if (serviceOptions && serviceOptions.length > 0) {
      return serviceOptions
    }
    return [{ id: '1-hora', label: '1 hora', price, salePrice: salePrice ?? null }]
  }, [commerceDisabled, onlinePayment, price, serviceOptions, salePrice])

  const activeOption: ProviderServiceOption | null =
    selectedOption ??
    effectiveServiceOptions[0] ??
    (price && price > 0
      ? { id: '1-hora', label: '1 hora', price, salePrice: salePrice ?? null }
      : null)

  const displayPrice = activeOption?.price ?? price ?? 0
  const displaySalePrice =
    activeOption?.salePrice && activeOption.salePrice < displayPrice
      ? activeOption.salePrice
      : null
  const displayUnit =
    activeOption && activeOption.id !== '1-hora'
      ? `/ ${activeOption.label}`
      : '/hr'

  // Monitor when profile CTA buttons scroll above the header bottom
  useEffect(() => {
    const checkVisibility = () => {
      const ctaEl = ctaSentinelRef.current
      if (!ctaEl) {
        setStickyBarVisible(false)
        return
      }
      const headerEl = document.querySelector<HTMLElement>('header')
      const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 80
      const isOutOfView = ctaEl.getBoundingClientRect().bottom <= headerBottom
      setStickyBarVisible((prev) => (prev === isOutOfView ? prev : isOutOfView))
    }

    checkVisibility()
    window.addEventListener('scroll', checkVisibility, { passive: true })
    window.addEventListener('resize', checkVisibility)
    return () => {
      window.removeEventListener('scroll', checkVisibility)
      window.removeEventListener('resize', checkVisibility)
    }
  }, [whatsappUrl, effectiveServiceOptions.length])

  // Sync sticky header CTA bar data with global Header
  useEffect(() => {
    actions.setProfileStickyBar({
      visible: stickyBarVisible,
      providerId,
      slug,
      image: image ?? null,
      name,
      location,
      price: displayPrice,
      salePrice: displaySalePrice,
      unit: displayUnit,
      whatsappUrl,
      phoneLabel: phoneFormatted || phone || 'WhatsApp',
      serviceOptions: effectiveServiceOptions,
      selectedOptionId: activeOption?.id ?? null,
      onSelectOption: setSelectedOption,
    })
  }, [
    actions,
    stickyBarVisible,
    providerId,
    slug,
    image,
    name,
    location,
    displayPrice,
    displaySalePrice,
    displayUnit,
    whatsappUrl,
    phoneFormatted,
    phone,
    effectiveServiceOptions,
    activeOption?.id,
  ])

  useEffect(() => {
    return () => {
      actions.setProfileStickyBar(null)
    }
  }, [actions])

  const socialLinks = [
    { key: 'twitter', url: profile?.social?.twitter, icon: faXTwitter, label: 'X / Twitter' },
    { key: 'instagram', url: profile?.social?.instagram, icon: faInstagram, label: 'Instagram' },
    { key: 'facebook', url: profile?.social?.facebook, icon: faFacebookF, label: 'Facebook' },
    { key: 'youtube', url: profile?.social?.youtube, icon: faYoutube, label: 'YouTube' },
  ].filter((item): item is typeof item & { url: string } => Boolean(item.url))

  const detailRows = [
    { label: 'Edad', value: profile?.age ? `${profile.age}` : null },
    { label: 'Nacionalidad', value: profile?.country ?? null },
    { label: 'Horario', value: profile?.schedule ?? null },
    { label: 'Altura', value: profile?.height ? `${profile.height} cm` : null },
    { label: 'Medidas', value: profile?.measures ?? null },
    { label: 'Pelo', value: profile?.hair ?? null },
    { label: 'Busto', value: profile?.breast ?? null },
    { label: 'Cola', value: profile?.back ?? null },
    { label: 'Dotación', value: profile?.extra ?? null },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value))

  const hasMap =
    (typeof lat === 'number' && typeof lng === 'number') || Boolean(location)

  const hasCtas = Boolean(whatsappUrl || effectiveServiceOptions.length > 0)

  return (
    <>
      <section className={cn('mx-auto max-w-7xl px-3 md:px-0 relative z-1 mt-6', `profile-${provider.slug}`)}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start pt-12">
          {/* ----- Left Sticky Column: Identity, CTAs, Details, Bio & Map ----- */}
          <div ref={infoRef} className="md:col-span-5 md:sticky space-y-12">
            {/* Avatar + primary identity */}
            <div className="flex items-start gap-4 md:gap-5">
              <div className="flex flex-col items-center shrink-0">
                {hasLinkedMood && providerMoodIndex !== null ? (
                  <button
                    type="button"
                    onClick={() => setActiveMoodModalIndex(providerMoodIndex)}
                    aria-label={`Ver mood de ${name}`}
                    className="group relative rounded-full cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
                  >
                    <div className="profile-avatar-reflect rounded-full bg-white p-1.25 theme-shadow ring-2 ring-(--brand-accent) ring-offset-2 ring-offset-transparent">
                      {image ? (
                        <Image
                          src={image}
                          alt={name}
                          width={144}
                          height={144}
                          priority
                          fetchPriority="high"
                          sizes="144px"
                          quality={80}
                          className="h-30 w-30 md:h-36 md:w-36 rounded-full object-cover object-top"
                        />
                      ) : (
                        <div className="h-30 w-30 md:h-36 md:w-36 rounded-full bg-(--brand-bg-dark) flex items-center justify-center text-4xl font-semibold text-white">
                          {name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <span className="absolute right-1 bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-(--brand-accent) text-lg font-semibold leading-none text-(--brand-bg-dark) shadow-md ring-2 ring-white transition-transform group-hover:scale-110">
                      +
                    </span>
                  </button>
                ) : (
                  <div className="profile-avatar-reflect rounded-full bg-white p-1.25 theme-shadow">
                    {image ? (
                      <Image
                        src={image}
                        alt={name}
                        width={144}
                        height={144}
                        priority
                        fetchPriority="high"
                        sizes="144px"
                        quality={80}
                        className="h-30 w-30 md:h-36 md:w-36 rounded-full object-cover object-top"
                      />
                    ) : (
                      <div className="h-30 w-30 md:h-36 md:w-36 rounded-full bg-(--brand-bg-dark) flex items-center justify-center text-4xl font-semibold text-white">
                        {name.charAt(0)}
                      </div>
                    )}
                  </div>
                )}

                {socialLinks.length > 0 && (
                  <div className="mt-5 flex items-center justify-center gap-3 text-lg text-white/80">
                    {socialLinks.map((social) => (
                      <a
                        key={social.key}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="transition hover:text-(--brand-accent)"
                      >
                        <FontAwesomeIcon icon={social.icon} />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <h1 className="text-2xl md:text-3xl font-semibold leading-tight text-white">
                  {rank > 0 && (
                    <FontAwesomeIcon icon={rankIcon} className="me-2 text-white" />
                  )}
                  {name}
                </h1>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-white/90">
                    <FontAwesomeIcon
                      icon={faCircle}
                      className={cn('text-[9px]', availabilityMeta.dotClass)}
                    />
                    <span>{availabilityMeta.label}</span>
                  </span>

                  {location && (
                    <span className="inline-flex items-center gap-1.5 text-white/85">
                      <FontAwesomeIcon icon={faLocationDot} className="text-white" />
                      <span>{location}</span>
                    </span>
                  )}
                </div>

                {displayPrice > 0 && (
                  <div className="pt-1 text-sm font-light text-white/90">
                    {displaySalePrice ? (
                      <p className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                        <FontAwesomeIcon
                          icon={faTag}
                          className="self-center text-white"
                        />
                        <span className="text-xs line-through text-white/50 tabular-nums">
                          ${formatPrice(displayPrice)}
                        </span>
                        <span className="text-lg md:text-xl font-semibold tracking-tight text-white tabular-nums">
                          CLP$ {formatPrice(displaySalePrice)}
                        </span>
                        <span className="text-xs text-white/70">{displayUnit}</span>
                        <span className="self-center rounded-full bg-(--brand-accent) px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-(--brand-bg-dark) dark:text-white leading-none">
                          Sale
                        </span>
                      </p>
                    ) : (
                      <p className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                        <FontAwesomeIcon icon={faTag} className="self-center text-white" />
                        <span>CLP$</span>
                        <span className="text-2xl font-semibold tracking-tight text-(--brand-accent) tabular-nums">
                          {formatPrice(displayPrice)}
                        </span>
                        <span className="text-white/70">{displayUnit}</span>
                      </p>
                    )}
                  </div>
                )}

                {/* Stacked conversion CTAs sized to the identity sub-column (sentinel for sticky header bar) */}
                {hasCtas && (
                  <div ref={ctaSentinelRef} className="flex w-full flex-col gap-2 pt-2">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-center text-sm font-medium text-white transition hover:bg-[#199045]"
                      >
                        <FontAwesomeIcon icon={faWhatsapp} className="text-lg" />
                        <span>{phoneFormatted || phone}</span>
                      </a>
                    )}

                    {effectiveServiceOptions.length > 0 && (
                      <ServicePaymentButton
                        providerId={providerId}
                        providerSlug={slug}
                        providerName={name}
                        providerImage={image ?? null}
                        options={effectiveServiceOptions}
                        selectedId={activeOption?.id ?? null}
                        onSelectOption={setSelectedOption}
                        fullWidth
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Mis datos (borderless white/12.5) */}
            {detailRows.length > 0 && (
              <div className="rounded-md bg-(--brand-glass-bg) p-5">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {detailRows.map((row) => (
                    <div key={row.label} className="flex flex-col">
                      <dt className="text-xs text-white/60">{row.label}</dt>
                      <dd className="font-medium text-white">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Sobre mí */}
            {description && (
              <div
                className="space-y-4 leading-6 text-sm text-white [&_p]:mb-5"
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}

            {/* Mapa */}
            {hasMap && (
              <div className="relative h-72 w-full overflow-hidden rounded-md">
                <ProviderMap
                  lat={lat}
                  lng={lng}
                  location={location}
                  title={name}
                  zoom={14}
                  className="absolute inset-0"
                />
              </div>
            )}
          </div>

          {/* ----- Right Sticky Column: Gallery & Private Content Tabs ----- */}
          <div ref={mediaRef} className="md:col-span-7 md:sticky">
            <ProviderMediaTabs
              media={media}
              providerId={providerId}
              providerSlug={slug}
              providerName={name}
              providerImage={image ?? null}
              onLayoutChange={recalculate}
            />
          </div>
        </div>
      </section>

      <section id="comments" className="mx-auto max-w-7xl px-3 md:px-0 relative z-1 pt-12 mt-6">
        <ProviderComments
          providerSlug={slug}
          providerName={name}
          providerImage={image}
          initialData={initialComments}
        />
      </section>

      <section className="relative z-1 pt-12" data-grid-sentinel>
        <RelatedProviders items={relatedProviders} />
      </section>

      {hasLinkedMood && moodEntries && activeMoodModalIndex !== null && (
        <MoodViewerModal
          entries={moodEntries}
          activeProviderIndex={activeMoodModalIndex}
          imageDurationSec={moodImageDurationSec}
          videoMaxDurationSec={moodVideoMaxDurationSec}
          onProviderChange={(nextIdx) => setActiveMoodModalIndex(nextIdx)}
          onClose={() => setActiveMoodModalIndex(null)}
        />
      )}
    </>
  )
}
