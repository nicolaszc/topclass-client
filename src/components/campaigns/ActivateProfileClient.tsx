'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface InviteData {
  ok: boolean
  status: 'pending' | 'active'
  name: string
  email: string
  slug: string
  imageUrl: string | null
  profileUrl: string
  wpAdminUrl: string
}

export default function ActivateProfileClient() {
  const searchParams = useSearchParams()
  const token = (searchParams.get('token') || '').trim()

  const [loading, setLoading] = useState(true)
  const [invite, setInvite] = useState<InviteData | null>(null)
  const [error, setError] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [activated, setActivated] = useState(false)

  useEffect(() => {
    let cancelled = false
    if (!token) {
      setError('Falta el token de activación en el enlace.')
      setLoading(false)
      return
    }

    fetch('/api/campaigns/invite/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<InviteData> & {
          message?: string
        }
        if (cancelled) return
        if (!res.ok || !data.ok) {
          setError(data.message || 'El enlace no es válido o ha expirado.')
        } else {
          setInvite(data as InviteData)
          if (data.status === 'active') {
            setActivated(true)
          }
        }
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo verificar el enlace. Intenta nuevamente.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [token])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (!accepted) {
      setError('Debes aceptar explícitamente publicar y activar tu perfil.')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/campaigns/invite/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, accepted: true }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        message?: string
        slug?: string
        wpAdminUrl?: string
      }
      if (!res.ok || !data.ok) {
        setError(data.message || 'No se pudo activar tu perfil.')
      } else {
        setActivated(true)
        if (invite) {
          setInvite({
            ...invite,
            status: 'active',
            slug: data.slug || invite.slug,
            wpAdminUrl: data.wpAdminUrl || invite.wpAdminUrl,
          })
        }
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
        className="rounded-2xl p-6 sm:p-8 border border-white/15 shadow-xl"
        style={{
          background: 'var(--brand-glass-bg)',
          backdropFilter: 'blur(var(--brand-glass-blur))',
        }}
      >
        {loading ? (
          <p className="text-center text-sm opacity-80 py-8">Verificando invitación...</p>
        ) : !invite ? (
          <div className="text-center space-y-4">
            <h1 className="text-xl font-bold">Enlace no válido</h1>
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
        ) : activated ? (
          <div className="text-center space-y-5">
            {invite.imageUrl ? (
              <img
                src={invite.imageUrl}
                alt={invite.name}
                className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-white/25"
              />
            ) : null}
            <h1 className="text-2xl font-bold">¡Tu perfil ya está activo!</h1>
            <p className="text-sm opacity-85">
              Hola <strong>{invite.name}</strong>, tu perfil ya se encuentra publicado y
              visible. Ya puedes ingresar a tu panel para completar fotos, tarifas, horarios
              y contenido exclusivo.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href={`/modelo/${encodeURIComponent(invite.slug)}`}
                className="px-5 py-2.5 rounded-xl font-semibold text-sm text-center"
                style={{
                  background: 'var(--brand-cta)',
                  color: 'var(--brand-text-dark)',
                }}
              >
                Ver mi perfil público
              </Link>
              <a
                href={invite.wpAdminUrl}
                className="px-5 py-2.5 rounded-xl font-semibold text-sm text-center border border-white/25 hover:bg-white/10 transition"
              >
                Ir a mi panel de administración
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="text-center space-y-3">
              {invite.imageUrl ? (
                <img
                  src={invite.imageUrl}
                  alt={invite.name}
                  className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-white/25"
                />
              ) : null}
              <h1 className="text-2xl font-bold">Activa tu perfil</h1>
              <p className="text-sm opacity-85">
                Hola <strong>{invite.name}</strong>. Preparamos un borrador privado con tu
                información básica para que puedas revisar cómo se ve la plataforma.
                <strong> Actualmente tu perfil está oculto y no es visible al público.</strong>
              </p>
              <p className="text-xs opacity-70">Cuenta asociada: {invite.email}</p>
            </div>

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

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Crea tu contraseña de acceso
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/20 border border-white/20 text-sm outline-none focus:border-[var(--brand-form-focus)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Confirmar contraseña
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                  placeholder="Repite tu contraseña"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/20 border border-white/20 text-sm outline-none focus:border-[var(--brand-form-focus)]"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-1"
              />
              <span>
                Acepto explícitamente publicar y activar mi perfil en la plataforma con la
                información ingresada (podré editarla u ocultarla cuando quiera desde mi
                panel).
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl font-bold text-sm transition disabled:opacity-60"
              style={{
                background: 'var(--brand-cta)',
                color: 'var(--brand-text-dark)',
              }}
            >
              {submitting ? 'Activando perfil...' : 'Aceptar y activar mi perfil'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
