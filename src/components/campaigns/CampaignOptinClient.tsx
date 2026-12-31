'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface OptinData {
  ok: boolean
  campaignName: string
  campaignCode: string
  vendorName: string
  isPaid: boolean
  priceClp: number
  priceLabel: string
  cyclesTotal: number
  optinStatus: string
}

export default function CampaignOptinClient() {
  const searchParams = useSearchParams()
  const token = (searchParams.get('token') || '').trim()

  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<OptinData | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [decision, setDecision] = useState<'accepted' | 'declined' | null>(null)

  useEffect(() => {
    let cancelled = false
    if (!token) {
      setError('Falta el token de campaña en el enlace.')
      setLoading(false)
      return
    }

    fetch('/api/campaigns/optin/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => ({}))) as Partial<OptinData> & {
          message?: string
        }
        if (cancelled) return
        if (!res.ok || !json.ok) {
          setError(json.message || 'El enlace de campaña no es válido.')
        } else {
          setData(json as OptinData)
          if (json.optinStatus === 'accepted' || json.optinStatus === 'declined') {
            setDecision(json.optinStatus)
          }
        }
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo cargar la invitación.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [token])

  async function respond(choice: 'accepted' | 'declined') {
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/campaigns/optin/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, decision: choice }),
      })
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        message?: string
      }
      if (!res.ok || !json.ok) {
        setError(json.message || 'No se pudo registrar tu respuesta.')
      } else {
        setDecision(choice)
      }
    } catch {
      setError('Error de conexión. Intenta nuevamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div
        className="rounded-2xl p-6 sm:p-8 border border-white/15 shadow-xl space-y-5"
        style={{
          background: 'var(--brand-glass-bg)',
          backdropFilter: 'blur(var(--brand-glass-blur))',
        }}
      >
        {loading ? (
          <p className="text-center text-sm opacity-80 py-8">Cargando campaña...</p>
        ) : !data ? (
          <div className="text-center space-y-4">
            <h1 className="text-xl font-bold">Invitación no válida</h1>
            <p className="text-sm opacity-80">{error}</p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 rounded-xl font-semibold text-sm"
              style={{
                background: 'var(--brand-cta)',
                color: 'var(--brand-text-dark)',
              }}
            >
              Ir al inicio
            </Link>
          </div>
        ) : decision ? (
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold">
              {decision === 'accepted'
                ? '¡Participación confirmada!'
                : 'Respuesta registrada'}
            </h1>
            <p className="text-sm opacity-85">
              {decision === 'accepted' ? (
                <>
                  Gracias <strong>{data.vendorName}</strong>. Confirmaste tu participación
                  en <strong>{data.campaignName}</strong>
                  {data.isPaid ? ` (${data.priceLabel})` : ''}.
                </>
              ) : (
                <>
                  Registramos que por ahora no participarás en{' '}
                  <strong>{data.campaignName}</strong>. No se realizará ningún cobro ni
                  publicación.
                </>
              )}
            </p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 rounded-xl font-semibold text-sm"
              style={{
                background: 'var(--brand-cta)',
                color: 'var(--brand-text-dark)',
              }}
            >
              Volver al inicio
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2">
              <p className="text-xs uppercase tracking-wider opacity-70">
                Invitación a campaña
              </p>
              <h1 className="text-2xl font-bold">{data.campaignName}</h1>
              <p className="text-sm opacity-85">
                Hola <strong>{data.vendorName}</strong>, te invitamos a participar en esta
                campaña promocional ({data.cyclesTotal}{' '}
                {data.cyclesTotal === 1 ? 'ciclo' : 'ciclos'}).
              </p>
            </div>

            {data.isPaid ? (
              <div
                className="p-4 rounded-xl text-sm border text-center"
                style={{
                  background: 'var(--brand-form-warning-bg)',
                  color: 'var(--brand-form-warning-text)',
                  borderColor: 'var(--brand-form-warning-border)',
                }}
              >
                Valor de participación: <strong>{data.priceLabel}</strong>
                <br />
                <span className="text-xs opacity-90">
                  Si aceptas, este monto se sumará automáticamente al detalle de tu próximo
                  ciclo de cobro mensual.
                </span>
              </div>
            ) : null}

            {error ? (
              <div
                className="p-3 rounded-xl text-sm border"
                style={{
                  background: 'var(--brand-form-error-bg)',
                  color: 'var(--brand-form-error-text)',
                  borderColor: 'var(--brand-form-error-border)',
                }}
              >
                {error}
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => respond('accepted')}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition disabled:opacity-60"
                style={{
                  background: 'var(--brand-cta)',
                  color: 'var(--brand-text-dark)',
                }}
              >
                Sí, quiero participar
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => respond('declined')}
                className="flex-1 py-3 rounded-xl font-semibold text-sm border border-white/25 hover:bg-white/10 transition disabled:opacity-60"
              >
                No por ahora
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
