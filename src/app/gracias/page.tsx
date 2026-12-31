'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheckCircle, faPlayCircle, faSpinner } from '@fortawesome/free-solid-svg-icons'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import type { AuthUser } from '@/interfaces/auth'
import type { OrderStatusPayload } from '@/interfaces/commerce'
import { formatPrice } from '@/lib/utils'

function GraciasContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { clearCart } = useCart()
  const { user, openAuthDrawer, setUserState } = useAuth()
  const orderId = searchParams.get('order') || ''
  const orderKey = searchParams.get('key') || ''
  const paymentId =
    searchParams.get('payment_id') || searchParams.get('collection_id') || ''

  const [order, setOrder] = useState<OrderStatusPayload | null>(null)
  const [loading, setLoading] = useState(Boolean(orderId && orderKey))
  const [claiming, setClaiming] = useState(false)
  const [claimError, setClaimError] = useState<string | null>(null)

  useEffect(() => {
    clearCart()
  }, [clearCart])

  useEffect(() => {
    if (!orderId || !orderKey) return

    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const fetchStatus = async (attempt: number) => {
      try {
        const res = await fetch(
          `/api/checkout/order-status?order=${encodeURIComponent(orderId)}&key=${encodeURIComponent(orderKey)}`,
          { cache: 'no-store' }
        )
        if (cancelled) return
        if (res.ok) {
          const data = (await res.json()) as OrderStatusPayload
          setOrder(data)
          if (!data.isPaid && attempt < 4) {
            timer = setTimeout(() => {
              void fetchStatus(attempt + 1)
            }, 2000)
            return
          }
        }
      } catch {
        // Keep friendly confirmation UI visible even if polling fails once.
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    const verifyThenPoll = async () => {
      if (paymentId) {
        try {
          const verifyRes = await fetch('/api/checkout/verify-return', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId, orderKey, paymentId }),
            cache: 'no-store',
          })
          if (cancelled) return
          if (verifyRes.ok) {
            const data = (await verifyRes.json()) as OrderStatusPayload
            setOrder(data)
            if (data.isPaid) {
              setLoading(false)
              return
            }
          }
        } catch {
          // Fall through to status polling if verify-return fails transiently.
        }
      }

      if (!cancelled) {
        await fetchStatus(0)
      }
    }

    void verifyThenPoll()
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [orderId, orderKey, paymentId])

  return (
    <section className="mx-auto max-w-xl px-4 py-14 text-white">
      <div className="rounded-xl bg-(--brand-glass-bg) p-8 text-center glass-blur">
        <FontAwesomeIcon
          icon={faCheckCircle}
          className="mb-3 text-4xl text-(--brand-form-success-text)"
        />
        <h1 className="text-2xl font-semibold">¡Gracias por tu compra!</h1>
        <p className="mt-2 text-sm text-white/80">
          {order
            ? `Recibimos tu orden #${order.orderNumber}.`
            : 'Tu pago fue procesado correctamente por Mercado Pago.'}
        </p>

        {loading && (
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-white/70">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
            <span>Confirmando estado final del pago...</span>
          </p>
        )}

        {order && (
          <div className="mt-6 rounded-lg bg-black/20 p-4 text-left text-sm space-y-2">
            {order.items.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="flex items-center justify-between gap-2">
                <span className="truncate text-white/90">{item.title}</span>
                <span className="shrink-0 font-semibold tabular-nums">
                  CLP$ {formatPrice(item.unitPrice)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-white/15 pt-2 font-bold">
              <span>Total</span>
              <span className="tabular-nums">CLP$ {formatPrice(order.total)}</span>
            </div>
          </div>
        )}

        {order?.hasContent && order.isPaid && (
          <div className="mt-5 rounded-lg border border-white/20 bg-black/25 p-4 text-sm text-white space-y-3">
            <p className="text-xs text-white/85">
              {order.onboardingToken
                ? 'Creamos tu cuenta automáticamente para que veas tu video al tiro. Elige tu contraseña personal para futuros ingresos:'
                : 'Tu contenido ya está disponible en tu zona privada:'}
            </p>
            {claimError && (
              <p className="text-xs text-(--brand-form-error-text)">{claimError}</p>
            )}
            <button
              type="button"
              disabled={claiming}
              onClick={async () => {
                const firstPid = order.contentProductIds?.[0]
                const targetPath = firstPid ? `/mi-cuenta/ver/${firstPid}` : '/mi-cuenta'
                if (order.onboardingToken) {
                  setClaiming(true)
                  setClaimError(null)
                  try {
                    const res = await fetch('/api/auth/claim-order', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        orderId: order.orderId,
                        orderKey,
                        token: order.onboardingToken,
                      }),
                    })
                    const data = (await res.json().catch(() => ({}))) as {
                      user?: AuthUser
                      message?: string
                    }
                    if (res.ok && data.user) {
                      setUserState(data.user, true)
                      router.push(
                        `/mi-cuenta/datos?setupPassword=1&next=${encodeURIComponent(targetPath)}`
                      )
                      return
                    }
                    setClaimError(data.message || 'No se pudo activar tu acceso.')
                  } catch {
                    setClaimError('Error de conexión. Intenta nuevamente.')
                  } finally {
                    setClaiming(false)
                  }
                  return
                }
                if (user) {
                  router.push(targetPath)
                } else {
                  openAuthDrawer({
                    mode: 'login',
                    email: order.customerEmail || '',
                    redirectTo: targetPath,
                  })
                }
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-accent) px-5 py-2.5 text-sm font-semibold text-(--brand-bg-dark) dark:text-white transition hover:brightness-110 cursor-pointer disabled:opacity-60"
            >
              {claiming ? (
                <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
              ) : (
                <FontAwesomeIcon icon={faPlayCircle} />
              )}
              <span>
                {order.onboardingToken ? 'Crear mi clave y ver contenido' : 'Ver mi contenido'}
              </span>
            </button>
          </div>
        )}

        {order?.hasService && (
          <div className="mt-5 rounded-lg border border-(--brand-form-success-border) bg-(--brand-form-success-bg) p-4 text-xs text-(--brand-form-success-text)">
            Te enviamos un correo con el resumen del servicio y un enlace privado para dar tu V°B° (o reportar cualquier inconveniente) una vez finalizado el encuentro.
            {order.customerConfirmUrl && (
              <div className="mt-3">
                <Link
                  href={order.customerConfirmUrl}
                  className="inline-flex rounded-full bg-white/15 px-4 py-1.5 font-semibold text-white hover:bg-white/25"
                >
                  Ir a confirmación de servicio
                </Link>
              </div>
            )}
          </div>
        )}

        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
        >
          Volver al inicio
        </Link>
      </div>
    </section>
  )
}

export default function GraciasPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-xl px-4 py-14 text-center text-white/75">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin text-xl" />
        </section>
      }
    >
      <GraciasContent />
    </Suspense>
  )
}
