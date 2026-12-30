'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faShoppingBag } from '@fortawesome/free-solid-svg-icons'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import type { ProfileStickyBarData } from '@/context/UIContext'
import { useCart } from '@/context/CartContext'
import ServicePaymentButton from '@/components/profile/ServicePaymentButton'
import { cn, formatPrice } from '@/lib/utils'

interface Props {
  data: ProfileStickyBarData | null
  isMobile: boolean
}

export default function ProfileStickyBar({ data, isMobile }: Props) {
  const { itemCount, openCart } = useCart()

  if (!data) {
    return null
  }

  const hasSale = Boolean(data.salePrice && data.salePrice < data.price)

  const priceBlock = data.price > 0 && (
    <div className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
      {hasSale && data.salePrice ? (
        <>
          <span className="text-xs line-through text-white/50 tabular-nums">
            ${formatPrice(data.price)}
          </span>
          <span className="text-sm md:text-lg font-semibold text-white tabular-nums">
            CLP$ {formatPrice(data.salePrice)}
          </span>
          <span className="hidden sm:inline text-xs text-white/70">{data.unit}</span>
          <span className="self-center rounded-full bg-(--brand-accent) px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-(--brand-bg-dark) dark:text-white leading-none">
            Sale
          </span>
        </>
      ) : (
        <>
          <span className="text-sm md:text-lg font-semibold text-(--brand-accent) tabular-nums">
            CLP$ {formatPrice(data.price)}
          </span>
          <span className="hidden sm:inline text-xs text-white/70">{data.unit}</span>
        </>
      )}
    </div>
  )

  // Mobile: covers the main header row so it blocks interaction and avoids stacking height
  if (isMobile) {
    if (!data.visible) {
      return null
    }

    return (
      <div className="absolute inset-0 z-20 flex items-center justify-between gap-2 bg-(--brand-bg-light) dark:bg-(--brand-bg-dark) px-3 pointer-events-auto">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white leading-tight">
            {data.name}
          </p>
          {priceBlock}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {itemCount > 0 && (
            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir carrito (${itemCount})`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-(--brand-glass-bg) text-white transition hover:bg-(--brand-glass-hover-bg) cursor-pointer glass-blur"
            >
              <FontAwesomeIcon icon={faShoppingBag} className="text-sm" />
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--brand-cta) px-1 text-[9px] font-bold leading-none text-white tabular-nums">
                {itemCount}
              </span>
            </button>
          )}

          {data.whatsappUrl && (
            <a
              href={data.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Escribir por WhatsApp a ${data.name}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:bg-[#199045]"
            >
              <FontAwesomeIcon icon={faWhatsapp} className="text-lg" />
            </a>
          )}

          {data.serviceOptions.length > 0 && (
            <ServicePaymentButton
              providerId={data.providerId}
              providerSlug={data.slug}
              providerName={data.name}
              providerImage={data.image}
              options={data.serviceOptions}
              selectedId={data.selectedOptionId}
              onSelectOption={data.onSelectOption}
              compact
              dropdownAlign="right"
            />
          )}
        </div>
      </div>
    )
  }

  // Desktop: expands as a second row inside <header>, pushing header::after gradient down cleanly
  return (
    <div
      className={cn(
        'relative z-10 grid transition-[grid-template-rows,opacity] duration-200 ease-out bg-(--brand-bg-light) dark:bg-(--brand-bg-dark)',
        data.visible
          ? 'grid-rows-[1fr] opacity-100'
          : 'grid-rows-[0fr] opacity-0 pointer-events-none'
      )}
    >
      <div className={cn(!data.visible && 'overflow-hidden')}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-2.5">
          <div className="flex min-w-0 items-center gap-4">
            <span className="truncate text-lg md:text-xl font-semibold text-white leading-none">
              {data.name}
            </span>
            {priceBlock}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {data.whatsappUrl && (
              <a
                href={data.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-2 text-sm font-medium text-white transition hover:bg-[#199045] whitespace-nowrap"
              >
                <FontAwesomeIcon icon={faWhatsapp} className="text-base" />
                <span>{data.phoneLabel}</span>
              </a>
            )}

            {data.serviceOptions.length > 0 && (
              <ServicePaymentButton
                providerId={data.providerId}
                providerName={data.name}
                options={data.serviceOptions}
                selectedId={data.selectedOptionId}
                onSelectOption={data.onSelectOption}
                compact
                dropdownAlign="right"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
