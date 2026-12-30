'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheckCircle,
  faExclamationTriangle,
  faLock,
  faPaperclip,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons'
import type { ServiceConfirmContext } from '@/interfaces/commerce'
import { cn, formatPrice } from '@/lib/utils'

interface Props {
  orderId: number
  role: 'customer' | 'vendor'
  token: string
  mode?: 'page' | 'inline'
  initialSummary?: {
    orderNumber: string
    providerName: string
    serviceLabel: string
    total: number
    paidAt?: string
  }
  onResolved?: (status: 'confirmed' | 'disputed') => void
}

export default function ServiceConfirmView({
  orderId,
  role,
  token,
  mode = 'page',
  initialSummary,
  onResolved,
}: Props) {
  const [context, setContext] = useState<ServiceConfirmContext | null>(() =>
    initialSummary
      ? {
          orderId,
          orderNumber: initialSummary.orderNumber,
          role,
          status: 'pending',
          resolvedAt: null,
          providerName: initialSummary.providerName,
          serviceLabel: initialSummary.serviceLabel,
          customerName: null,
          total: initialSummary.total,
          paidAt: initialSummary.paidAt ?? null,
        }
      : null
  )
  const [loading, setLoading] = useState(!initialSummary)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showDisputeForm, setShowDisputeForm] = useState(false)
  const [note, setNote] = useState('')
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [resolvedStatus, setResolvedStatus] = useState<'confirmed' | 'disputed' | null>(null)

  useEffect(() => {
    if (initialSummary || !orderId || !token) {
      return
    }

    let cancelled = false
    const loadContext = async () => {
      try {
        const res = await fetch(
          `/api/service-confirm?order=${encodeURIComponent(String(orderId))}&role=${encodeURIComponent(role)}&token=${encodeURIComponent(token)}`,
          { cache: 'no-store' }
        )
        const data = (await res.json().catch(() => ({}))) as ServiceConfirmContext & {
          message?: string
        }
        if (cancelled) return

        if (!res.ok) {
          setLoadError(data.message || 'El enlace no es válido o ya expiró.')
        } else {
          setContext(data)
          if (data.status === 'confirmed' || data.status === 'disputed') {
            setResolvedStatus(data.status)
          }
        }
      } catch {
        if (!cancelled) {
          setLoadError('No se pudo cargar la información del servicio.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadContext()
    return () => {
      cancelled = true
    }
  }, [initialSummary, orderId, role, token])

  const submitDecision = async (action: 'confirm' | 'dispute') => {
    setSubmitError(null)
    if (action === 'dispute' && note.trim().length < 10) {
      setSubmitError('Cuéntanos brevemente qué ocurrió (mínimo 10 caracteres).')
      return
    }

    if (evidenceFile && evidenceFile.size > 10 * 1024 * 1024) {
      setSubmitError('El archivo adjunto no debe superar los 10 MB.')
      return
    }

    setSubmitting(true)
    try {
      let res: Response
      if (action === 'dispute' && evidenceFile) {
        const formData = new FormData()
        formData.append('order', String(orderId))
        formData.append('role', role)
        formData.append('token', token)
        formData.append('action', action)
        formData.append('note', note.trim())
        formData.append('evidence', evidenceFile)
        res = await fetch('/api/service-confirm', {
          method: 'POST',
          body: formData,
        })
      } else {
        res = await fetch('/api/service-confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order: orderId,
            role,
            token,
            action,
            note: action === 'dispute' ? note.trim() : '',
          }),
        })
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        status?: 'confirmed' | 'disputed'
        message?: string
      }

      if (!res.ok) {
        setSubmitError(data.message || 'No se pudo registrar tu respuesta.')
        return
      }

      const finalStatus = data.status === 'disputed' ? 'disputed' : 'confirmed'
      setResolvedStatus(finalStatus)
      setShowDisputeForm(false)
      onResolved?.(finalStatus)
    } catch {
      setSubmitError('Error de conexión. Intenta nuevamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDisputeSubmit = (event: FormEvent) => {
    event.preventDefault()
    void submitDecision('dispute')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl bg-(--brand-glass-bg) p-8 text-sm text-white/80 glass-blur">
        <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
        <span>Cargando información del servicio...</span>
      </div>
    )
  }

  if (loadError || !context) {
    return (
      <div className="rounded-xl border border-(--brand-form-error-border) bg-(--brand-form-error-bg) p-6 text-center text-(--brand-form-error-text)">
        <FontAwesomeIcon icon={faExclamationTriangle} className="mb-2 text-2xl" />
        <p className="text-sm font-medium">{loadError || 'Enlace inválido.'}</p>
        {mode === 'page' && (
          <Link
            href="/"
            className="mt-4 inline-flex items-center justify-center rounded-full bg-(--brand-cta) px-5 py-2 text-sm font-semibold text-white hover:bg-(--brand-cta-hover)"
          >
            Volver al inicio
          </Link>
        )}
      </div>
    )
  }

  const isVendor = context.role === 'vendor'
  const confirmButtonLabel = isVendor
    ? 'Confirmar servicio realizado'
    : 'Sí, todo bien (Dar V°B°)'
  const formattedDate = context.paidAt
    ? new Date(context.paidAt).toLocaleDateString('es-CL', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : null

  if (resolvedStatus) {
    const isOk = resolvedStatus === 'confirmed'
    return (
      <div
        className={cn(
          'rounded-xl border p-6 text-center',
          isOk
            ? 'border-(--brand-form-success-border) bg-(--brand-form-success-bg) text-(--brand-form-success-text)'
            : 'border-(--brand-form-warning-border) bg-(--brand-form-warning-bg) text-(--brand-form-warning-text)'
        )}
      >
        <FontAwesomeIcon
          icon={isOk ? faCheckCircle : faExclamationTriangle}
          className="mb-2 text-3xl"
        />
        <h3 className="text-lg font-semibold text-white">
          {isOk
            ? isVendor
              ? '¡Servicio marcado como realizado!'
              : '¡Gracias por confirmar tu V°B°!'
            : 'Reporte enviado de forma privada'}
        </h3>
        <p className="mt-1.5 text-sm">
          {isOk
            ? `Tu confirmación para la orden #${context.orderNumber} quedó registrada.`
            : `Nuestro equipo administrador revisará tu reporte de la orden #${context.orderNumber} a la brevedad.`}
        </p>
        {mode === 'page' && (
          <Link
            href="/"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-(--brand-cta) px-6 py-2.5 text-sm font-semibold text-white hover:bg-(--brand-cta-hover)"
          >
            Volver al inicio
          </Link>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-xl bg-(--brand-glass-bg) text-white glass-blur',
        mode === 'inline' ? 'border border-(--brand-form-warning-border) p-5' : 'p-6 md:p-8'
      )}
    >
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-(--brand-accent)">
          {mode === 'inline'
            ? 'Paso previo requerido'
            : isVendor
              ? 'Confirmación de modelo'
              : 'Confirmación de servicio'}
        </p>
        <h2 className={cn('mt-1 font-semibold leading-tight', mode === 'inline' ? 'text-lg' : 'text-2xl')}>
          {isVendor
            ? `¿Cómo resultó el servicio #${context.orderNumber}?`
            : `¿Cómo resultó tu servicio con ${context.providerName}?`}
        </h2>
        <p className="mt-1 text-sm text-white/75">
          {context.serviceLabel}
          {formattedDate ? ` · ${formattedDate}` : ''}
          {context.total > 0 ? ` · CLP$ ${formatPrice(context.total)}` : ''}
          {isVendor && context.customerName ? ` · Cliente: ${context.customerName}` : ''}
        </p>
      </div>

      {submitError && (
        <div className="mb-4 rounded-lg border border-(--brand-form-error-border) bg-(--brand-form-error-bg) px-4 py-2.5 text-sm text-(--brand-form-error-text)">
          {submitError}
        </div>
      )}

      {!showDisputeForm ? (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            disabled={submitting}
            onClick={() => void submitDecision('confirm')}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-5 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
            ) : (
              <FontAwesomeIcon icon={faCheckCircle} />
            )}
            <span>{confirmButtonLabel}</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setSubmitError(null)
              setShowDisputeForm(true)
            }}
            className="flex items-center justify-center gap-2 rounded-full border border-white/25 bg-black/20 px-5 py-3 text-sm font-medium text-white transition hover:bg-black/35 cursor-pointer"
          >
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-xs text-amber-300" />
            <span>{isVendor ? 'Reportar incidencia' : 'Reportar un problema'}</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleDisputeSubmit} className="space-y-4">
          <div>
            <label htmlFor={`vb-note-${orderId}`} className="mb-1.5 block text-sm font-medium text-white">
              Cuéntanos qué pasó
            </label>
            <textarea
              id={`vb-note-${orderId}`}
              required
              minLength={10}
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                isVendor
                  ? 'Ej: El cliente no se presentó, pidió algo fuera de lo acordado...'
                  : 'Ej: Nunca se concretó el encuentro, hubo un problema con el horario...'
              }
              className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor={`vb-evidence-${orderId}`}
              className="mb-1.5 flex items-center gap-2 text-sm font-medium text-white"
            >
              <FontAwesomeIcon icon={faPaperclip} className="text-xs text-(--brand-accent)" />
              <span>Adjuntar evidencia opcional (imagen, audio o PDF, máx. 10 MB)</span>
            </label>
            <input
              id={`vb-evidence-${orderId}`}
              type="file"
              accept="image/*,audio/*,.pdf"
              onChange={(e) => setEvidenceFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-xs text-white/85 file:mr-3 file:rounded-full file:border-0 file:bg-(--brand-cta) file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-(--brand-cta-hover)"
            />
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/65">
              <FontAwesomeIcon icon={faLock} className="text-[10px]" />
              <span>
                Confidencial: solo el administrador podrá revisar este archivo. La otra parte no tendrá acceso.
              </span>
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) disabled:opacity-60 cursor-pointer"
            >
              {submitting && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
              <span>Enviar reporte privado</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setShowDisputeForm(false)
                setSubmitError(null)
              }}
              className="rounded-full bg-black/25 px-5 py-2.5 text-sm font-medium text-white/85 transition hover:bg-black/40 cursor-pointer"
            >
              Volver
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
