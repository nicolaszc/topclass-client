'use client'

import { useRef, useState } from 'react'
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
import ProviderMediaTabs from '@/components/providers/ProviderMediaTabs'
import ProviderComments from '@/components/providers/ProviderComments'
import ServicePaymentButton from '@/components/providers/ServicePaymentButton'
import ProviderMap from '@/components/ui/ProviderMap'
import RelatedProviders from '@/components/providers/RelatedProviders'
import { useDualStickyColumns } from '@/hooks/useDualStickyColumns'
import { getRankIcon } from '@/lib/rank'
import { cn, formatPrice } from '@/lib/utils'

interface Props {
  provider: Provider
  media: ProviderMediaBuckets
  relatedProviders?: Provider[]
  initialComments?: ProviderCommentsPayload | null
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
}: Props) {
  const infoRef = useRef<HTMLDivElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const [selectedOption, setSelectedOption] =
    useState<ProviderServiceOption | null>(null)
  const { recalculate } = useDualStickyColumns({
    leftRef: infoRef,
    rightRef: mediaRef,
  })

  const {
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

  const effectiveServiceOptions: ProviderServiceOption[] =
    onlinePayment && price && price > 0
      ? serviceOptions && serviceOptions.length > 0
        ? serviceOptions
        : [{ id: '1-hora', label: '1 hora', price, salePrice: salePrice ?? null }]
      : []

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

  const hasMap =
    (typeof lat === 'number' && typeof lng === 'number') || Boolean(location)

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 md:px-6 relative z-1">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start pt-6 md:pt-8">
          {/* ----- Left Sticky Column: Identity, Details, Bio & Map ----- */}
          <div ref={infoRef} className="md:col-span-5 md:sticky space-y-6">
            {/* Avatar + primary identity (formerly fixed header bar) */}
            <div className="flex items-start gap-4 md:gap-5">
              <div className="flex flex-col items-center shrink-0">
                {image ? (
                  <Image
                    src={image}
                    alt={name}
                    width={144}
                    height={144}
                    priority
                    unoptimized
                    className="h-30 w-30 md:h-36 md:w-36 rounded-full object-cover object-top mask-radial-at-top-left mask-radial-[40px]"
                  />
                ) : (
                  <div className="h-30 w-30 md:h-36 md:w-36 rounded-full bg-gray-200/60 dark:bg-gray-200/10 flex items-center justify-center text-4xl font-semibold">
                    {name.charAt(0)}
                  </div>
                )}

                {socialLinks.length > 0 && (
                  <div className="mt-3 flex items-center justify-center gap-3 text-lg text-white/80">
                    {socialLinks.map((social) => (
                      <a
                        key={social.key}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="transition hover:text-(--highlight-d)"
                      >
                        <FontAwesomeIcon icon={social.icon} />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <h1 className="text-2xl md:text-3xl font-semibold leading-tight">
                  {rank > 0 && (
                    <FontAwesomeIcon icon={rankIcon} className="me-2 text-amber-400" />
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
                    <span className="inline-flex items-center gap-1.5 text-white/75">
                      <FontAwesomeIcon icon={faLocationDot} className="text-(--highlight-d)" />
                      <span>{location}</span>
                    </span>
                  )}
                </div>

                {displayPrice > 0 && (
                  <div className="pt-1 text-sm font-light text-white/90">
                    {displaySalePrice ? (
                      <div className="relative inline-flex flex-wrap items-baseline gap-x-1.5 pt-3 pr-2">
                        <span className="absolute top-0 right-0 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-300 leading-none">
                          Oferta
                        </span>
                        <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                          <FontAwesomeIcon
                            icon={faTag}
                            className="self-center text-(--highlight-d)"
                          />
                          <span className="text-xs line-through text-white/50 tabular-nums">
                            ${formatPrice(displayPrice)}
                          </span>
                          <span className="text-xl font-semibold tracking-tight text-white tabular-nums">
                            CLP$ {formatPrice(displaySalePrice)}
                          </span>
                          <span className="text-xs text-white/70">{displayUnit}</span>
                        </span>
                      </div>
                    ) : (
                      <p className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                        <FontAwesomeIcon icon={faTag} className="self-center text-(--highlight-d)" />
                        <span>CLP$</span>
                        <span className="text-2xl font-semibold tracking-tight text-amber-500 tabular-nums">
                          {formatPrice(displayPrice)}
                        </span>
                        <span className="text-white/70">{displayUnit}</span>
                      </p>
                    )}
                  </div>
                )}

                {(whatsappUrl || (onlinePayment && price && price > 0)) && (
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-2">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#199045]"
                      >
                        <FontAwesomeIcon icon={faWhatsapp} className="text-lg" />
                        <span>{phoneFormatted || phone}</span>
                      </a>
                    )}

                    {effectiveServiceOptions.length > 0 && (
                      <ServicePaymentButton
                        providerId={provider.id}
                        providerName={name}
                        options={effectiveServiceOptions}
                        onSelectOption={setSelectedOption}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Mis datos */}
            {detailRows.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h2 className="mb-3 text-base font-semibold">Mis datos</h2>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {detailRows.map((row) => (
                    <div key={row.label} className="flex flex-col">
                      <dt className="text-xs text-white/55">{row.label}</dt>
                      <dd className="font-medium text-white/95">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Sobre mí */}
            {description && (
              <div>
                <h2 className="mb-3 text-xl font-semibold">Sobre mí</h2>
                <div
                  className="space-y-4 txt"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              </div>
            )}

            {/* Mapa */}
            {hasMap && (
              <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-white/10">
                <ProviderMap
                  lat={lat}
                  lng={lng}
                  location={location}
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
              providerName={name}
              onLayoutChange={recalculate}
            />
          </div>
        </div>
      </section>

      <section id="comments" className="mx-auto max-w-7xl px-4 md:px-6 relative z-1 mt-16">
        <ProviderComments
          providerSlug={slug}
          providerName={name}
          providerImage={image}
          initialData={initialComments}
        />
      </section>

      <section className="relative z-1 mt-16" data-grid-sentinel>
        <RelatedProviders items={relatedProviders} />
      </section>
    </>
  )
}
