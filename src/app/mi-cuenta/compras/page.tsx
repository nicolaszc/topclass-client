'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faReceipt, faSpinner } from '@fortawesome/free-solid-svg-icons'
import AccountShell from '@/components/account/AccountShell'
import { useAuth } from '@/context/AuthContext'
import type { AccountOrderItem } from '@/interfaces/auth'
import { formatPrice } from '@/lib/utils'

function getOrderBadge(status: string) {
  if (status === 'completed') {
    return {
      label: 'Completada',
      cls: 'border-(--brand-form-success-border) bg-(--brand-form-success-bg) text-(--brand-form-success-text)',
    }
  }
  if (status === 'pending' || status === 'on-hold') {
    return {
      label: 'Pendiente',
      cls: 'border-(--brand-form-warning-border) bg-(--brand-form-warning-bg) text-(--brand-form-warning-text)',
    }
  }
  return {
    label: status,
    cls: 'border-white/20 bg-white/10 text-white/80',
  }
}

export default function MiCuentaComprasPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<AccountOrderItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch('/api/auth/my-orders', { cache: 'no-store' })
        const data = (await res.json().catch(() => ({}))) as {
          orders?: AccountOrderItem[]
        }
        if (!cancelled) {
          setOrders(Array.isArray(data.orders) ? data.orders : [])
        }
      } catch {
        if (!cancelled) setOrders([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [user])

  return (
    <AccountShell title="Mis compras">
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-(--brand-glass-bg) p-12 text-sm text-white/75 glass-blur">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
          <span>Cargando tus compras...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl bg-(--brand-glass-bg) p-10 text-center glass-blur">
          <FontAwesomeIcon icon={faReceipt} className="mb-3 text-3xl text-(--brand-accent)" />
          <h2 className="text-lg font-semibold">Todavía no registras compras</h2>
          <p className="mt-1.5 text-sm text-white/75">
            Aquí aparecerán tus órdenes de servicios y contenidos junto con su estado.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const badge = getOrderBadge(order.status)
            const dateLabel = order.createdAt
              ? new Date(order.createdAt).toLocaleDateString('es-CL', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : ''

            return (
              <div
                key={order.orderId}
                className="rounded-xl bg-(--brand-glass-bg) p-5 space-y-3 glass-blur"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <div>
                    <p className="text-sm font-semibold">Orden #{order.orderNumber}</p>
                    {dateLabel && <p className="text-xs text-white/65">{dateLabel}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="text-sm font-bold tabular-nums">
                      CLP$ {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                <ul className="space-y-1.5 text-sm">
                  {order.items.map((item, idx) => (
                    <li key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-2">
                      <span className="truncate text-white/90">{item.title}</span>
                      {item.kind === 'content' && order.isPaid ? (
                        <Link
                          href={`/mi-cuenta/ver/${item.productId}`}
                          className="shrink-0 rounded-full bg-(--brand-accent) px-3 py-0.5 text-[11px] font-semibold text-(--brand-bg-dark) dark:text-white"
                        >
                          Ver video
                        </Link>
                      ) : (
                        <span className="shrink-0 text-xs text-white/70 tabular-nums">
                          CLP$ {formatPrice(item.unitPrice)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>

                {order.hasService && order.isPaid && order.customerVbStatus && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-xs">
                    <span className="text-white/75">
                      V°B° Servicio:{' '}
                      <strong className="text-white">
                        {order.customerVbStatus === 'confirmed'
                          ? 'Confirmado'
                          : order.customerVbStatus === 'disputed'
                            ? 'Reporte enviado'
                            : 'Pendiente'}
                      </strong>
                    </span>
                    {order.confirmUrl && order.customerVbStatus === 'pending' && (
                      <Link
                        href={order.confirmUrl}
                        className="rounded-full bg-(--brand-cta) px-3.5 py-1 font-semibold text-white hover:bg-(--brand-cta-hover)"
                      >
                        Confirmar / Reportar V°B°
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </AccountShell>
  )
}
