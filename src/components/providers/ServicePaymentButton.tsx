'use client'

import { useEffect, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheck,
  faChevronDown,
  faCreditCard,
} from '@fortawesome/free-solid-svg-icons'
import type { ProviderServiceOption } from '@/interfaces/provider'
import { cn, formatPrice } from '@/lib/utils'

interface Props {
  providerId: number
  providerName: string
  options: ProviderServiceOption[]
  onSelectOption?: (option: ProviderServiceOption) => void
}

export default function ServicePaymentButton({
  providerId,
  providerName,
  options,
  onSelectOption,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string>(options[0]?.id ?? '')

  const selected =
    options.find((opt) => opt.id === selectedId) ?? options[0] ?? null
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

  // Single default option (no chevron / dropdown)
  if (!hasMultiple) {
    return (
      <button
        type="button"
        data-online-payment="true"
        data-provider-id={providerId}
        data-option-id={selected.id}
        data-product-id={selected.productId ?? undefined}
        data-variation-id={selected.variationId ?? undefined}
        aria-label={`Pagar servicio de ${providerName} (${selected.label} – CLP$ ${formatPrice(effectivePrice)})`}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-(--highlight-d) px-5 py-2.5 text-sm font-semibold text-[#041926] transition hover:brightness-110 cursor-pointer"
      >
        <FontAwesomeIcon icon={faCreditCard} className="text-base" />
        <span>Pagar servicio</span>
        {hasSale && (
          <span className="rounded-full bg-[#041926] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
            Oferta
          </span>
        )}
      </button>
    )
  }

  // Multiple service variations -> split button with dropdown menu
  return (
    <div ref={containerRef} className="relative inline-flex w-full sm:w-auto">
      <div className="inline-flex w-full sm:w-auto items-stretch overflow-hidden rounded-full bg-(--highlight-d) text-[#041926]">
        <button
          type="button"
          data-online-payment="true"
          data-provider-id={providerId}
          data-option-id={selected.id}
          data-product-id={selected.productId ?? undefined}
          data-variation-id={selected.variationId ?? undefined}
          aria-label={`Pagar ${selected.label} con ${providerName} por CLP$ ${formatPrice(effectivePrice)}`}
          className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold transition hover:brightness-95 cursor-pointer"
        >
          <FontAwesomeIcon icon={faCreditCard} className="text-base" />
          <span>Pagar servicio</span>
          <span className="rounded-full bg-[#041926]/15 px-2 py-0.5 text-[11px] font-medium">
            {selected.label}
          </span>
          {hasSale && (
            <span className="rounded-full bg-[#041926] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
              Oferta
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label="Elegir duración del servicio"
          className="inline-flex items-center justify-center border-l border-[#041926]/20 px-3 py-2.5 transition hover:bg-[#041926]/10 cursor-pointer"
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
          className="absolute left-0 top-full z-30 mt-2 w-68 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 bg-[#062235] p-1.5 text-sm text-white shadow-xl backdrop-blur-md"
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
                    setSelectedId(opt.id)
                    onSelectOption?.(opt)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition cursor-pointer',
                    isSelected
                      ? 'bg-(--highlight-d)/20 text-(--highlight-d)'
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
                      <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-300">
                        Oferta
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
