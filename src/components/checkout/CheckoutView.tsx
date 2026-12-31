'use client'

import { useState, type FormEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faLock,
  faShieldHalved,
  faShoppingBag,
  faSpinner,
  faTrash,
} from '@fortawesome/free-solid-svg-icons'
import { getCartItemEffectivePrice, useCart } from '@/context/CartContext'
import { useSiteConfig } from '@/context/SiteConfigContext'
import type { PendingConfirmationItem } from '@/interfaces/commerce'
import ServiceConfirmView from '@/components/checkout/ServiceConfirmView'
import { formatPrice } from '@/lib/utils'

export default function CheckoutView() {
  const { items, subtotal, removeItem } = useCart()
  const { failover } = useSiteConfig()
  const commerceDisabled = Boolean(failover?.commerceDisabled)

  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')

  const [checkingPending, setCheckingPending] = useState(false)
  const [pendingQueue, setPendingQueue] = useState<PendingConfirmationItem[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (commerceDisabled) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center text-white">
        <div className="rounded-xl border border-amber-300/35 bg-black/30 p-8 backdrop-blur-md">
          <FontAwesomeIcon icon={faShieldHalved} className="mb-3 text-3xl text-amber-300" />
          <h1 className="text-2xl font-semibold">Compras en pausa temporal</h1>
          <p className="mt-2 text-sm text-white/80">
            Estamos operando en modo respaldo para mantener el catálogo disponible. El pago online volverá a activarse en breve.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-(--brand-cta) px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Volver al catálogo</span>
          </Link>
        </div>
      </section>
    )
  }

  const checkPendingForEmail = async (candidateEmail: string) => {
    const clean = candidateEmail.trim()
    if (!clean || !clean.includes('@')) {
      setPendingQueue([])
      return
    }

    setCheckingPending(true)
    try {
      const res = await fetch('/api/checkout/pending', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        pending?: PendingConfirmationItem[]
      }
      setPendingQueue(Array.isArray(data.pending) ? data.pending : [])
    } catch {
      // Fail open on blur check; server create-order strictly enforces gate anyway.
    } finally {
      setCheckingPending(false)
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (items.length === 0) {
      setError('Tu carrito está vacío.')
      return
    }

    if (pendingQueue.length > 0) {
      setError('Confirma o reporta el servicio anterior antes de continuar con tu nueva compra.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/mercadopago/create-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          items: items.map((item) => ({
            kind: item.kind,
            productId: item.productId ?? null,
            variationId: item.variationId ?? null,
            providerId: item.providerId,
            optionId: item.optionId ?? null,
          })),
        }),
      })

      const data = (await res.json().catch(() => ({}))) as {
        code?: string
        message?: string
        pending?: PendingConfirmationItem[]
        initPoint?: string
        sandboxInitPoint?: string
        isSandbox?: boolean
      }

      if (res.status === 409 && data.code === 'pending_service_confirmation') {
        setPendingQueue(Array.isArray(data.pending) ? data.pending : [])
        setError(data.message || 'Tienes un servicio anterior pendiente de confirmación.')
        return
      }

      if (!res.ok) {
        setError(data.message || 'No se pudo iniciar el pago con Mercado Pago.')
        return
      }

      const targetUrl =
        data.isSandbox && data.sandboxInitPoint ? data.sandboxInitPoint : data.initPoint

      if (!targetUrl) {
        setError('Mercado Pago no devolvió una URL de pago válida.')
        return
      }

      window.location.href = targetUrl
    } catch {
      setError('Error de conexión al preparar tu compra. Intenta nuevamente.')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center text-white">
        <div className="rounded-xl bg-(--brand-glass-bg) p-10 glass-blur">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-2xl text-(--brand-accent)">
            <FontAwesomeIcon icon={faShoppingBag} />
          </div>
          <h1 className="text-2xl font-semibold">Tu carrito está vacío</h1>
          <p className="mt-2 text-sm text-white/75">
            Agrega un servicio o contenido desde cualquier perfil para continuar con el pago.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-xs" />
            <span>Explorar perfiles</span>
          </Link>
        </div>
      </section>
    )
  }

  const activePending = pendingQueue[0] ?? null

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-14 text-white">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-semibold">Finalizar compra</h1>
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-(--brand-glass-bg) px-3.5 py-1.5 text-xs text-white/85 glass-blur">
          <FontAwesomeIcon icon={faShieldHalved} className="text-(--brand-accent)" />
          <span>Pago protegido por Mercado Pago</span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Customer Form + Pending V°B° Gate */}
        <div className="space-y-6 lg:col-span-7">
          <form
            id="checkout-form"
            onSubmit={handleSubmit}
            className="rounded-xl bg-(--brand-glass-bg) p-6 md:p-7 space-y-5 glass-blur"
          >
            <h2 className="text-lg font-semibold">Tus datos</h2>
            <p className="text-xs text-white/70 -mt-3">
              Usaremos tu correo para enviarte el comprobante y el acceso inmediato a tu compra.
            </p>

            <div>
              <label htmlFor="checkout-email" className="mb-1.5 block text-sm font-medium">
                Correo electrónico *
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => void checkPendingForEmail(email)}
                placeholder="tu@correo.com"
                className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
              />
              {checkingPending && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/70">
                  <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                  <span>Verificando historial de servicios...</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-first-name" className="mb-1.5 block text-sm font-medium">
                  Nombre o alias *
                </label>
                <input
                  id="checkout-first-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-last-name" className="mb-1.5 block text-sm font-medium">
                  Apellido (opcional)
                </label>
                <input
                  id="checkout-last-name"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Opcional"
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="checkout-phone" className="mb-1.5 block text-sm font-medium">
                Teléfono / WhatsApp (opcional)
              </label>
              <input
                id="checkout-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+56 9 ..."
                className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-(--brand-form-error-border) bg-(--brand-form-error-bg) px-4 py-3 text-sm text-(--brand-form-error-text)">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || checkingPending || pendingQueue.length > 0}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                  <span>Redirigiendo a Mercado Pago...</span>
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faLock} className="text-xs" />
                  <span>Pagar CLP$ {formatPrice(subtotal)} con Mercado Pago</span>
                </>
              )}
            </button>
          </form>

          {/* Inline Pending V°B° Gate */}
          {activePending && (
            <ServiceConfirmView
              key={activePending.orderId}
              orderId={activePending.orderId}
              role="customer"
              token={activePending.token}
              mode="inline"
              initialSummary={{
                orderNumber: activePending.orderNumber,
                providerName: activePending.providerName,
                serviceLabel: activePending.serviceLabel,
                total: activePending.total,
                paidAt: activePending.paidAt,
              }}
              onResolved={() => {
                setError(null)
                setPendingQueue((prev) =>
                  prev.filter((entry) => entry.orderId !== activePending.orderId)
                )
              }}
            />
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="rounded-xl bg-(--brand-glass-bg) p-6 lg:col-span-5 glass-blur">
          <h2 className="mb-4 text-lg font-semibold">Resumen de tu compra</h2>

          <ul className="space-y-3">
            {items.map((item) => {
              const effectivePrice = getCartItemEffectivePrice(item)
              const hasSale = effectivePrice < item.price

              return (
                <li
                  key={item.key}
                  className="flex items-start gap-3 rounded-lg bg-black/20 p-3"
                >
                  <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-(--brand-bg-dark)">
                    {item.providerImage ? (
                      <Image
                        src={item.providerImage}
                        alt={item.title}
                        width={44}
                        height={56}
                        sizes="44px"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-white/60">
                        {item.providerName.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-(--brand-accent)">
                      {item.kind === 'service' ? 'Servicio' : 'Video'}
                    </span>
                    <p className="mt-1 truncate text-sm font-medium">{item.title}</p>
                    {item.subtitle && (
                      <p className="truncate text-xs text-white/70">{item.subtitle}</p>
                    )}
                    <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                      {hasSale && (
                        <span className="text-xs text-white/45 line-through">
                          ${formatPrice(item.price)}
                        </span>
                      )}
                      <span className="text-sm font-semibold">
                        CLP$ {formatPrice(effectivePrice)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label={`Quitar ${item.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/60 transition hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faTrash} className="text-xs" />
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-5 border-t border-white/15 pt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-white/80">Total</span>
              <span className="text-2xl font-bold tabular-nums">
                CLP$ {formatPrice(subtotal)}
              </span>
            </div>
            <p className="mt-2 text-xs text-white/60">
              Los precios finales se validan directamente en el servidor antes de abrir Mercado Pago.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
