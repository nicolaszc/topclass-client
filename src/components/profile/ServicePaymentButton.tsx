'use client'

import { useEffect, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheck,
  faChevronDown,
  faCreditCard,
} from '@fortawesome/free-solid-svg-icons'
import type { ProviderServiceOption } from '@/interfaces/provider'
import { useCart } from '@/context/CartContext'
import { cn, formatPrice } from '@/lib/utils'

interface Props {
  providerId: number
  providerSlug?: string
  providerName: string
  providerImage?: string | null
  options: ProviderServiceOption[]
  selectedId?: string | null
  fullWidth?: boolean
  compact?: boolean
  dropdownAlign?: 'left' | 'right'
  onSelectOption?: (option: ProviderServiceOption) => void
}

export default function ServicePaymentButton({
  providerId,
  providerSlug = '',
  providerName,
  providerImage = null,
  options,
  selectedId: controlledSelectedId,
  fullWidth = false,
  compact = false,
  dropdownAlign = 'left',
  onSelectOption,
}: Props) {
  const { addServiceItem } = useCart()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    options[0]?.id ?? ''
  )

  const activeId =
    controlledSelectedId !== undefined && controlledSelectedId !== null
      ? controlledSelectedId
      : internalSelectedId

  const selected =
    options.find((opt) => opt.id === activeId) ?? options[0] ?? null
  const hasMultiple = options.length > 1

  useEffect(() => {
    if (!open) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  if (!selected) {
    return null
  }

  const hasSale = Boolean(selected.salePrice && selected.salePrice < selected.price)
  const effectivePrice =
    hasSale && selected.salePrice ? selected.salePrice : selected.price

  const handlePayClick = () => {
    setOpen(false)
    addServiceItem({
      providerId,
      providerSlug,
      providerName,
      providerImage,
      optionId: selected.id,
      label: selected.label,
      productId: selected.productId ?? null,
      variationId: selected.variationId ?? null,
      price: selected.price,
      salePrice: selected.salePrice ?? null,
    })
  }

  const widthClass = fullWidth ? 'w-full' : 'w-auto'
  const padSingleClass = compact
    ? 'h-9 px-3.5 py-2 text-xs md:px-6 md:text-sm'
    : 'px-5 py-2.5 text-sm'
  const padSplitClass = compact
    ? 'h-9 px-3 py-2 text-xs md:px-5 md:text-sm'
    : 'px-4 py-2.5 text-sm'
  const padToggleClass = compact ? 'h-9 px-2.5 py-2' : 'px-3.5 py-2.5'

  // Single default option (no chevron / dropdown)
  if (!hasMultiple) {
    return (
      <button
        type="button"
        onClick={handlePayClick}
        data-online-payment="true"
        data-provider-id={providerId}
        data-option-id={selected.id}
        data-product-id={selected.productId ?? undefined}
        data-variation-id={selected.variationId ?? undefined}
        aria-label={`Pagar servicio de ${providerName} (${selected.label} – CLP$ ${formatPrice(effectivePrice)})`}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full bg-(--brand-cta) font-semibold text-white transition hover:bg-(--brand-cta-hover) cursor-pointer whitespace-nowrap',
          widthClass,
          padSingleClass
        )}
      >
        <FontAwesomeIcon icon={faCreditCard} className={compact ? 'text-xs' : 'text-base'} />
        <span>{compact ? 'Pagar' : 'Pagar servicio'}</span>
        {hasSale && (
          <span className="rounded-full bg-(--brand-accent) px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white leading-none">
            Sale
          </span>
        )}
      </button>
    )
  }

  // Multiple service variations -> split button with dropdown menu
  return (
    <div ref={containerRef} className={cn('relative inline-flex', widthClass)}>
      <div
        className={cn(
          'inline-flex items-stretch overflow-hidden rounded-full bg-(--brand-cta) text-white',
          widthClass
        )}
      >
        <button
          type="button"
          onClick={handlePayClick}
          data-online-payment="true"
          data-provider-id={providerId}
          data-option-id={selected.id}
          data-product-id={selected.productId ?? undefined}
          data-variation-id={selected.variationId ?? undefined}
          aria-label={`Pagar ${selected.label} con ${providerName} por CLP$ ${formatPrice(effectivePrice)}`}
          className={cn(
            'inline-flex flex-1 items-center justify-center gap-2 font-semibold transition hover:bg-(--brand-cta-hover) cursor-pointer whitespace-nowrap',
            padSplitClass
          )}
        >
          <FontAwesomeIcon icon={faCreditCard} className={compact ? 'text-xs' : 'text-base'} />
          <span>{compact ? 'Pagar' : 'Pagar servicio'}</span>
          {!compact && (
            <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-medium text-white">
              {selected.label}
            </span>
          )}
          {hasSale && !compact && (
            <span className="rounded-full bg-(--brand-accent) px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white leading-none">
              Sale
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label="Elegir duración del servicio"
          className={cn(
            'inline-flex items-center justify-center border-l border-white/25 transition hover:bg-(--brand-cta-hover) cursor-pointer',
            padToggleClass
          )}
        >
          <FontAwesomeIcon
            icon={faChevronDown}
            className={cn(
              'text-xs transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>
      </div>

      {open && (
        <ul
          role="listbox"
          aria-label="Tarifas disponibles"
          className={cn(
            'absolute top-full z-50 mt-2 w-68 max-w-[calc(100vw-2rem)] rounded-md bg-(--brand-surface-dark) p-1.5 text-sm text-white shadow-xl backdrop-blur-md',
            dropdownAlign === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {options.map((opt) => {
            const isSelected = opt.id === selected.id
            const optHasSale = Boolean(opt.salePrice && opt.salePrice < opt.price)
            const optEffective =
              optHasSale && opt.salePrice ? opt.salePrice : opt.price

            return (
              <li key={opt.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    setInternalSelectedId(opt.id)
                    onSelectOption?.(opt)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left transition cursor-pointer',
                    isSelected
                      ? 'bg-(--brand-accent)/20 text-(--brand-accent)'
                      : 'text-white/90 hover:bg-white/10'
                  )}
                >
                  <span className="flex items-center gap-1.5 font-medium">
                    <FontAwesomeIcon
                      icon={faCheck}
                      className={cn(
                        'text-xs',
                        isSelected ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    <span>{opt.label}</span>
                    {optHasSale && (
                      <span className="rounded-full bg-(--brand-accent) px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white leading-none">
                        Sale
                      </span>
                    )}
                  </span>
                  <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
                    CLP$ {formatPrice(optEffective)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
