'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRight,
  faLock,
  faShoppingBag,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { getCartItemEffectivePrice, useCart } from '@/context/CartContext'
import { cn, formatPrice } from '@/lib/utils'

export default function FastCartDrawer() {
  const { items, itemCount, subtotal, isOpen, closeCart, removeItem } = useCart()

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, closeCart])

  return (
    <div
      id="fast-cart-offcanvas"
      aria-hidden={!isOpen}
      className={cn(
        'fixed inset-0 z-80 flex justify-end transition-opacity duration-300',
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      )}
    >
      {/* Clickable backdrop on desktop */}
      <button
        type="button"
        aria-label="Cerrar carrito"
        tabIndex={isOpen ? 0 : -1}
        onClick={closeCart}
        className="hidden md:block flex-1 bg-black/50 backdrop-blur-xs cursor-pointer"
      />

      {/* Offcanvas panel: full screen mobile, ~1/4 desktop, same .gradient as #mobile-menu */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Tu carrito"
        className={cn(
          'gradient flex h-dvh w-full flex-col text-white shadow-2xl transition-transform duration-300 ease-out md:w-1/4 md:min-w-88 md:max-w-105',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FontAwesomeIcon icon={faShoppingBag} className="text-lg text-(--brand-accent)" />
            <h2 className="text-lg font-semibold leading-none">Tu carrito</h2>
            {itemCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-(--brand-cta) px-1.5 text-[11px] font-bold leading-none text-white tabular-nums">
                {itemCount}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-(--brand-glass-bg) text-white transition hover:bg-(--brand-glass-hover-bg) cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="text-lg" />
          </button>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-white/75">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-(--brand-glass-bg) text-2xl">
                <FontAwesomeIcon icon={faShoppingBag} />
              </div>
              <p className="text-sm font-medium">Tu carrito está vacío</p>
              <p className="max-w-60 text-xs text-white/60">
                Agrega un servicio o video desde cualquier perfil para pagar rápido con Mercado Pago.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const effectivePrice = getCartItemEffectivePrice(item)
                const hasSale = effectivePrice < item.price

                return (
                  <li
                    key={item.key}
                    className="flex items-start gap-3 rounded-lg bg-(--brand-glass-bg) p-3 glass-blur"
                  >
                    <Link
                      href={`/modelo/${item.providerSlug}`}
                      onClick={closeCart}
                      className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-(--brand-bg-dark)"
                    >
                      {item.providerImage ? (
                        <Image
                          src={item.providerImage}
                          alt={item.title}
                          width={48}
                          height={64}
                          sizes="48px"
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-white/60">
                          {item.providerName.charAt(0)}
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-(--brand-accent)">
                        {item.kind === 'service' ? 'Servicio' : 'Video'}
                      </span>

                      <p className="mt-1 truncate text-sm font-semibold leading-tight text-white">
                        {item.title}
                      </p>

                      {item.subtitle && (
                        <p className="truncate text-xs text-white/75">{item.subtitle}</p>
                      )}

                      <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
                        {hasSale && (
                          <span className="text-xs text-white/50 line-through">
                            ${formatPrice(item.price)}
                          </span>
                        )}
                        <span className="text-sm font-semibold text-white">
                          CLP$ {formatPrice(effectivePrice)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Quitar ${item.title} del carrito`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/70 transition hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faTrash} className="text-xs" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/15 px-5 py-5 space-y-3">
          {items.length > 0 && (
            <>
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-white/80">Total a pagar</span>
                <span className="text-xl font-bold text-white tabular-nums">
                  CLP$ {formatPrice(subtotal)}
                </span>
              </div>

              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
              >
                <span>Ir al checkout</span>
                <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
              </Link>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-white/65">
                <FontAwesomeIcon icon={faLock} className="text-[10px]" />
                <span>Pago seguro con Mercado Pago</span>
              </p>
            </>
          )}

          <button
            type="button"
            onClick={closeCart}
            className="w-full rounded-full bg-(--brand-glass-bg) px-6 py-2.5 text-sm font-medium text-white transition hover:bg-(--brand-glass-hover-bg) cursor-pointer glass-blur"
          >
            Seguir navegando
          </button>
        </div>
      </aside>
    </div>
  )
}
