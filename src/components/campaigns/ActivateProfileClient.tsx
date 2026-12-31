'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBolt,
  faBullhorn,
  faChartLine,
  faCheck,
  faComments,
  faCreditCard,
  faDice,
  faFilm,
  faQrcode,
  faRocket,
  faShieldHalved,
  faSpinner,
  faStar,
  faUser,
  faUserPen,
  faXmark,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons'
import { useSiteConfig } from '@/context/SiteConfigContext'
import type {
  CampaignLandingContent,
  ComparisonCellValue,
} from '@/interfaces/landing'
import { cn } from '@/lib/utils'

interface InviteData {
  ok: boolean
  status: 'pending' | 'active'
  name: string
  username?: string
  email: string
  slug: string
  imageUrl: string | null
  profileUrl: string
  wpAdminUrl: string
}

const ICON_MAP: Record<string, IconDefinition> = {
  user: faUser,
  'credit-card': faCreditCard,
  film: faFilm,
  bolt: faBolt,
  bullhorn: faBullhorn,
  dice: faDice,
  shield: faShieldHalved,
  'chart-line': faChartLine,
  star: faStar,
  qrcode: faQrcode,
  comments: faComments,
  rocket: faRocket,
}

function buildFallbackLanding(brand: string): CampaignLandingContent {
  return {
    heroTitle: `${brand}: tu vitrina digital para brillar y ganar más`,
    heroSubtitle:
      'Muestra tu trabajo, tus servicios y tus contenidos de manera profesional, directa y segura. Tú decides cómo presentarte, cuánto cobrar y cómo conectar con tus clientes sin intermediarios.',
    heroCtaLogin: 'Edita tu perfil',
    heroCtaActivate: 'Aceptar y activar mi perfil',
    heroFormNoteActive:
      'Tu cuenta ya está lista. Verifica tus datos e ingresa directo a tu panel para editar tu perfil.',
    heroFormNotePending:
      'Preparamos tu perfil borrador (oculto al público). Crea tu contraseña y acepta para activarlo al instante.',
    featuresTitle: 'Todo lo que necesitas para destacar',
    featuresSubtitle:
      'Tu perfil SEO, tus contenidos protegidos, pagos seguros y promoción automática en un solo lugar.',
    featuresCtaLabel: 'Visita tu perfil',
    features: [
      {
        icon: 'user',
        title: 'Perfil que seduce + SEO automático',
        description:
          'Fotos, videos, horarios, mapa interactivo y posicionamiento en Google para que tus clientes siempre encuentren lo mejor de ti.',
      },
      {
        icon: 'credit-card',
        title: 'Pagos directos con respaldo V°B°',
        description:
          'Cobra servicios y contenido con Mercado Pago bajo confirmación simétrica y liquidaciones transparentes a tu cuenta.',
      },
      {
        icon: 'film',
        title: 'Vende tu contenido protegido',
        description:
          'Fotos y videos exclusivos con streaming firmado anti-descarga y marca de agua automática para cuidar tu material.',
      },
      {
        icon: 'bolt',
        title: 'Moods 24h en portada y perfil',
        description:
          'Publica historias en foto o video que se muestran arriba en el Home y directamente en el avatar circular de tu perfil.',
      },
      {
        icon: 'bullhorn',
        title: 'Promoción automática en redes + QR',
        description:
          'Publicaciones programadas en X y Telegram con tus fotos, links con seguimiento y tu código QR descargable sin costo extra.',
      },
      {
        icon: 'dice',
        title: 'Posicionamiento justo + Prioridad Máxima opcional',
        description:
          'El orden rota dinámicamente para dar visibilidad real a todas, eliminando viejos vicios de ranking. Si quieres acelerar aún más, puedes activar Prioridad Máxima en recomendados.',
        fullWidth: true,
      },
    ],
    pricingTitle: 'Compara planes y beneficios',
    pricingCards: [
      {
        title: 'Otros sitios',
        price: '+$150.000',
        period: '/mes',
        bullets: [
          'Planes caros',
          'Pocas herramientas',
          'Sin guía personalizada',
          'Soporte limitado',
        ],
      },
      {
        title: 'Competencia',
        price: '+$200.000',
        period: '/mes',
        bullets: [
          'Comisiones ocultas',
          'Restricciones en tu contenido',
          'Perfiles poco personalizados',
          'Sin comunidad real',
        ],
      },
      {
        title: brand,
        price: '$75.000',
        originalPrice: '$100.000',
        period: '/mes',
        highlighted: true,
        promoTitle: 'Etapa de lanzamiento / Marcha blanca',
        promoPrice: '$0 / mes',
        bullets: [
          'Todo lo que necesitas para destacar',
          'Soporte real y cercano',
          'Sin comisiones ocultas',
          'Comunidad activa y fanbase propia',
        ],
        footnotes: [
          'Durante la marcha blanca el fee base es $0. Solo pagas si decides sumar impulsos opcionales como Prioridad Máxima o campañas pagadas.',
        ],
        ctaLabel: 'Activar / Ingresar ahora',
        ctaUrl: '#landing-auth-card',
      },
    ],
    comparisonTitle: 'Compara y elige',
    colOtherLabel: 'Otros sitios',
    colCompetitorLabel: 'Competencia',
    colUsLabel: brand,
    comparisonRows: [
      { label: 'Planes accesibles / marcha blanca', other: 'partial', competitor: 'no', us: 'yes' },
      { label: 'Venta de contenido protegido anti-descarga', badge: 'Destacado', other: 'no', competitor: 'no', us: 'yes' },
      { label: 'Pago online + respaldo V°B°', badge: 'Destacado', other: 'no', competitor: 'no', us: 'yes' },
      { label: 'Promoción automática en X / Telegram + QR', badge: 'Destacado', other: 'no', competitor: 'no', us: 'yes' },
      { label: 'Moods 24h en Home y Perfil', other: 'no', competitor: 'no', us: 'yes' },
      { label: 'SEO automático + per-vendor', other: 'no', competitor: 'partial', us: 'yes' },
      { label: 'Control total', other: 'no', competitor: 'partial', us: 'yes' },
      { label: 'Comunidad y fans', other: 'no', competitor: 'no', us: 'yes' },
      { label: 'Soporte cercano', other: 'no', competitor: 'no', us: 'yes' },
      { label: 'Posicionamiento aleatorio justo', badge: 'Destacado', other: 'no', competitor: 'no', us: 'yes' },
    ],
    finalCtaTitle: '¿Lista para brillar y ganar más?',
    finalCtaSubtitle:
      'Tu vitrina digital está lista. Activa tu cuenta, personaliza tu perfil y comienza a crecer hoy mismo.',
    finalCtaButtonLabel: 'Ingresar / Activar ahora',
    finalCtaButtonUrl: '#landing-auth-card',
  }
}

function ComparisonIcon({ value }: { value: ComparisonCellValue }) {
  if (value === 'yes') {
    return <FontAwesomeIcon icon={faCheck} className="text-lg text-[#25D366]" aria-label="Sí" />
  }
  if (value === 'partial') {
    return <FontAwesomeIcon icon={faCheck} className="text-lg text-white/45" aria-label="Parcial" />
  }
  return <FontAwesomeIcon icon={faXmark} className="text-lg text-[#ff4d6d]" aria-label="No" />
}

interface Props {
  landing?: CampaignLandingContent | null
}

export default function ActivateProfileClient({ landing }: Props) {
  const searchParams = useSearchParams()
  const siteConfig = useSiteConfig()
  const brandName = siteConfig.branding.brandText || siteConfig.site.brandName || 'Plataforma'

  const content = useMemo<CampaignLandingContent>(() => {
    const fallback = buildFallbackLanding(brandName)
    if (!landing) return fallback
    return {
      ...fallback,
      ...landing,
      features: landing.features?.length ? landing.features : fallback.features,
      pricingCards: landing.pricingCards?.length ? landing.pricingCards : fallback.pricingCards,
      comparisonRows: landing.comparisonRows?.length ? landing.comparisonRows : fallback.comparisonRows,
    }
  }, [landing, brandName])

  const token = (searchParams.get('token') || '').trim()
  const urlUser = (searchParams.get('user') || '').trim()
  const urlPassword = searchParams.get('password') || ''
  const urlSlug = (searchParams.get('slug') || '').trim()

  const [loadingInvite, setLoadingInvite] = useState(Boolean(token))
  const [invite, setInvite] = useState<InviteData | null>(null)
  const [inviteError, setInviteError] = useState('')

  const [loginUser, setLoginUser] = useState(urlUser)
  const [loginPassword, setLoginPassword] = useState(urlPassword)
  const [rememberMe, setRememberMe] = useState(true)

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accepted, setAccepted] = useState(false)

  const [activated, setActivated] = useState(false)
  const [ssoUrl, setSsoUrl] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!token) {
      setLoadingInvite(false)
      return
    }

    let cancelled = false
    setLoadingInvite(true)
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
          setInviteError(data.message || 'El enlace de activación no es válido o ha expirado.')
        } else {
          const valid = data as InviteData
          setInvite(valid)
          setLoginUser((prev) => prev || valid.username || valid.email || '')
          if (valid.status === 'active') {
            setActivated(true)
          }
        }
      })
      .catch(() => {
        if (!cancelled) setInviteError('No se pudo verificar el enlace. Intenta nuevamente.')
      })
      .finally(() => {
        if (!cancelled) setLoadingInvite(false)
      })

    return () => {
      cancelled = true
    }
  }, [token])

  const activeSlug = invite?.slug || urlSlug
  const profileHref = activeSlug ? `/modelo/${encodeURIComponent(activeSlug)}` : '/'
  const isActivationMode = Boolean(token && invite && invite.status === 'pending' && !activated)

  async function handleActivateSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')

    if (!accepted) {
      setFormError('Debes aceptar explícitamente publicar y activar tu perfil.')
      return
    }
    if (newPassword.length < 6) {
      setFormError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (newPassword !== confirmPassword) {
      setFormError('Las contraseñas no coinciden.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/campaigns/invite/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: newPassword, accepted: true }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        message?: string
        slug?: string
        username?: string
        wpAdminUrl?: string
        wpSsoUrl?: string
      }
      if (!res.ok || !data.ok) {
        setFormError(data.message || 'No se pudo activar tu perfil.')
        return
      }

      // Transition into Login-ready state with BOTH username and newly created password prefilled
      setActivated(true)
      setLoginUser(data.username || invite?.username || invite?.email || urlUser)
      setLoginPassword(newPassword)
      if (data.wpSsoUrl) {
        setSsoUrl(data.wpSsoUrl)
      }
      if (invite) {
        setInvite({
          ...invite,
          status: 'active',
          slug: data.slug || invite.slug,
          username: data.username || invite.username,
          wpAdminUrl: data.wpAdminUrl || invite.wpAdminUrl,
        })
      }
    } catch {
      setFormError('Error de conexión. Intenta nuevamente.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')

    // Fast path right after activation if we already hold a fresh single-use SSO URL
    if (ssoUrl) {
      setSubmitting(true)
      window.location.assign(ssoUrl)
      return
    }

    if (!loginUser.trim() || !loginPassword) {
      setFormError('Ingresa tu usuario y contraseña para continuar.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginUser.trim(),
          password: loginPassword,
          remember: rememberMe,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        user?: { wpAdminUrl?: string | null }
        wpSsoUrl?: string | null
        message?: string
      }

      if (!res.ok || !data.user) {
        setFormError(data.message || 'Usuario o contraseña incorrectos.')
        setSubmitting(false)
        return
      }

      if (data.wpSsoUrl) {
        window.location.assign(data.wpSsoUrl)
        return
      }

      window.location.assign(data.user.wpAdminUrl || '/mi-cuenta')
    } catch {
      setFormError('Error de conexión. Intenta nuevamente.')
      setSubmitting(false)
    }
  }

  const handleAnchorOrNavigate = (href?: string) => {
    if (!href) return
    if (href.startsWith('#')) {
      const el = document.querySelector(href)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }

  return (
    <div className="relative z-1 text-white overflow-x-clip">
      {/* ===== 1. HERO + DUAL-MODE LOGIN / ACTIVATION CARD ===== */}
      <section className="mx-auto max-w-7xl px-4 md:px-0 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left space-y-5">
            {invite?.imageUrl ? (
              <div className="flex items-center justify-center lg:justify-start gap-3">
                <img
                  src={invite.imageUrl}
                  alt={invite.name}
                  className="h-14 w-14 rounded-full object-cover object-top ring-2 ring-(--brand-accent) shadow-lg"
                />
                <div className="text-left">
                  <p className="text-xs uppercase tracking-wider text-(--brand-accent) font-semibold">
                    {isActivationMode ? 'Invitación privada' : 'Bienvenida'}
                  </p>
                  <p className="text-base font-semibold leading-tight">{invite.name}</p>
                </div>
              </div>
            ) : null}

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight text-white">
              {content.heroTitle}
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-white/85 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {content.heroSubtitle}
            </p>
          </div>

          <div className="lg:col-span-5" id="landing-auth-card">
            <div className="rounded-2xl border border-white/15 bg-(--brand-glass-bg) glass-blur p-6 sm:p-8 theme-shadow">
              {loadingInvite ? (
                <div className="py-10 text-center text-sm text-white/80 flex flex-col items-center gap-3">
                  <FontAwesomeIcon icon={faSpinner} className="animate-spin text-2xl text-(--brand-accent)" />
                  <span>Verificando tu enlace...</span>
                </div>
              ) : (
                <>
                  {inviteError ? (
                    <div
                      className="mb-4 rounded-xl border px-3.5 py-2.5 text-xs"
                      style={{
                        background: 'var(--brand-form-warning-bg)',
                        color: 'var(--brand-form-warning-text)',
                        borderColor: 'var(--brand-form-warning-border)',
                      }}
                    >
                      {inviteError}
                    </div>
                  ) : null}

                  {activated && token ? (
                    <div
                      className="mb-4 rounded-xl border px-3.5 py-3 text-xs leading-relaxed"
                      style={{
                        background: 'var(--brand-form-success-bg)',
                        color: 'var(--brand-form-success-text)',
                        borderColor: 'var(--brand-form-success-border)',
                      }}
                    >
                      <strong>¡Tu perfil ya está activo y visible!</strong>
                      <br />
                      Tus datos quedaron cargados abajo. Haz clic en el botón para ingresar directo a tu panel.
                    </div>
                  ) : null}

                  {formError ? (
                    <div
                      className="mb-4 rounded-xl border px-3.5 py-2.5 text-xs"
                      style={{
                        background: 'var(--brand-form-error-bg)',
                        color: 'var(--brand-form-error-text)',
                        borderColor: 'var(--brand-form-error-border)',
                      }}
                    >
                      {formError}
                    </div>
                  ) : null}

                  {isActivationMode ? (
                    <form onSubmit={handleActivateSubmit} className="space-y-4">
                      <div>
                        <h2 className="text-xl font-bold leading-tight">Activa tu perfil</h2>
                        <p className="mt-1 text-xs text-white/75">
                          Estado actual: <strong className="text-(--brand-accent)">Borrador oculto al público</strong>
                        </p>
                      </div>

                      <div>
                        <label htmlFor="act-user" className="mb-1 block text-xs font-semibold">
                          Usuario
                        </label>
                        <input
                          id="act-user"
                          type="text"
                          value={loginUser}
                          readOnly
                          className="w-full rounded-xl border border-white/20 bg-black/30 px-3.5 py-2.5 text-sm text-white/90 outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="act-pwd" className="mb-1 block text-xs font-semibold">
                          Crea tu contraseña (mín. 6 caracteres)
                        </label>
                        <input
                          id="act-pwd"
                          type="password"
                          required
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-(--brand-form-focus)"
                        />
                      </div>

                      <div>
                        <label htmlFor="act-pwd-confirm" className="mb-1 block text-xs font-semibold">
                          Confirmar contraseña
                        </label>
                        <input
                          id="act-pwd-confirm"
                          type="password"
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-(--brand-form-focus)"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-white/90 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={accepted}
                          onChange={(e) => setAccepted(e.target.checked)}
                          className="mt-0.5 accent-(--brand-accent)"
                        />
                        <span>
                          Acepto explícitamente publicar y activar mi perfil con la información cargada (podré editarla u ocultarla cuando quiera).
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) disabled:opacity-60 cursor-pointer"
                      >
                        {submitting ? (
                          <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                        ) : (
                          <FontAwesomeIcon icon={faCheck} />
                        )}
                        <span>{submitting ? 'Activando...' : content.heroCtaActivate}</span>
                      </button>

                      <p className="rounded-xl border border-white/15 bg-black/20 px-3 py-2 text-[11px] leading-relaxed text-white/80">
                        * {content.heroFormNotePending}
                      </p>
                    </form>
                  ) : (
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <div>
                        <label htmlFor="login-user" className="mb-1 block text-xs font-semibold">
                          Usuario o correo
                        </label>
                        <input
                          id="login-user"
                          type="text"
                          required
                          autoComplete="username"
                          value={loginUser}
                          onChange={(e) => setLoginUser(e.target.value)}
                          placeholder="tu-usuario"
                          className="w-full rounded-xl border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-(--brand-form-focus)"
                        />
                      </div>

                      <div>
                        <label htmlFor="login-pwd" className="mb-1 block text-xs font-semibold">
                          Contraseña
                        </label>
                        <input
                          id="login-pwd"
                          type="password"
                          required={!ssoUrl}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => {
                            setLoginPassword(e.target.value)
                            if (ssoUrl) setSsoUrl(null)
                          }}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-(--brand-form-focus)"
                        />
                      </div>

                      <label className="flex items-center gap-2 text-xs text-white/85 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="accent-(--brand-accent)"
                        />
                        <span>Recordarme</span>
                      </label>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) disabled:opacity-60 cursor-pointer"
                      >
                        {submitting ? (
                          <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                        ) : (
                          <FontAwesomeIcon icon={faUserPen} />
                        )}
                        <span>{submitting ? 'Ingresando...' : content.heroCtaLogin}</span>
                      </button>

                      {activated && activeSlug ? (
                        <Link
                          href={profileHref}
                          className="flex w-full items-center justify-center rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                        >
                          Ver mi perfil público
                        </Link>
                      ) : null}

                      <p className="rounded-xl border border-white/15 bg-black/20 px-3 py-2 text-[11px] leading-relaxed text-white/80">
                        * {content.heroFormNoteActive}
                      </p>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Decorative curved arrow 1 (tinted from site accent) */}
      <div className="mx-auto max-w-7xl px-4 md:px-0 relative pointer-events-none hidden md:block">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="38"
          height="94"
          fill="none"
          className="absolute -top-12 right-[38%] rotate-30 scale-x-[-1] opacity-65 text-(--brand-accent)"
        >
          <path
            fill="currentColor"
            d="M15.62 78.242c-.529-6.6-1.122-13.196-1.575-19.8a437 437 0 0 0-6.7-52.378c-.216-1.13-.522-2.36-.274-3.424.183-.782 1.13-1.796 1.871-1.923.726-.124 1.85.56 2.38 1.224.582.728.772 1.818.984 2.783a337 337 0 0 1 7.105 52.804 176 176 0 0 0 2.31 21.465 19 19 0 0 0 1.707-2.528c1.983-4.208 3.783-8.506 5.907-12.64.466-.906 2.1-1.915 2.992-1.755 1.816.325 1.94 1.987 1.373 3.59-.277.782-.55 1.568-.897 2.32-3.394 7.4-6.722 14.832-10.236 22.174-2.034 4.246-4.35 4.446-6.773.626-4.984-7.858-9.827-15.806-14.715-23.726-.345-.56-.817-1.195-.805-1.786.018-.91.175-2.385.688-2.593a3.97 3.97 0 0 1 3.142.23c.916.553 1.464 1.759 2.098 2.729 2.8 4.282 5.572 8.582 8.355 12.876z"
          />
        </svg>
      </div>

      {/* ===== 2. FEATURES ===== */}
      <section
        id="features"
        className="mx-auto max-w-7xl px-4 md:px-0 py-14 md:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
            <h2 className="text-3xl font-bold leading-tight text-white">
              {content.featuresTitle}
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              {content.featuresSubtitle}
            </p>
            <Link
              href={profileHref}
              className="inline-flex items-center gap-2 rounded-full bg-(--brand-cta) px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
            >
              <FontAwesomeIcon icon={faUser} className="text-xs" />
              <span>{content.featuresCtaLabel}</span>
            </Link>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {content.features.map((feat, idx) => {
              const iconDef = ICON_MAP[feat.icon] || faStar
              return (
                <div
                  key={`${feat.title}-${idx}`}
                  className={cn(
                    'rounded-2xl border border-white/12 bg-(--brand-glass-bg) glass-blur p-6 transition hover:bg-(--brand-glass-hover-bg)',
                    feat.fullWidth && 'md:col-span-2'
                  )}
                >
                  <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-black/25 text-xl text-(--brand-accent)">
                    <FontAwesomeIcon icon={iconDef} />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{feat.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                    {feat.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Decorative curved arrow 2 */}
      <div className="mx-auto max-w-7xl px-4 md:px-0 relative pointer-events-none hidden md:block h-10">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="90"
          height="140"
          fill="none"
          className="absolute -top-12 left-[28%] rotate-25 opacity-25 text-white"
        >
          <path
            fill="currentColor"
            d="M44.975 92.82c2.15-1.717 3.31-2.635 4.462-3.562 28.062-22.594 24.327-65.217-7.304-82.502-3.616-1.977-7.585-3.33-11.439-4.848-1.697-.668-3.435-.481-4.08 1.555-.667 2.1.924 2.914 2.51 3.64 4.368 1.998 9.032 3.546 13.034 6.118 25.979 16.703 27.813 52.68 3.797 71.754-1.269 1.006-2.676 1.846-4.63 3.182.11-1.946.133-3.195.266-4.432.142-1.318.442-2.62.574-3.938.166-1.643-.273-3.31-2.131-3.222-.902.042-2.266 1.44-2.504 2.441a115 115 0 0 0-2.114 11.76 4.63 4.63 0 0 0 3.172 5.12c3.894 1.445 7.85 2.75 11.862 3.8.957.25 2.77-.406 3.257-1.21.962-1.59-.214-2.809-1.795-3.381-1.99-.723-4.024-1.328-6.937-2.276"
          />
        </svg>
      </div>

      {/* ===== 3. PRICING CARDS ===== */}
      <section className="mx-auto max-w-7xl px-4 md:px-0 py-10 md:py-16">
        <h2 className="mb-8 text-center text-3xl font-bold text-white">
          {content.pricingTitle}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {content.pricingCards.map((card, idx) => {
            const isHighlighted = Boolean(card.highlighted)
            const isHash = Boolean(card.ctaUrl && card.ctaUrl.startsWith('#'))
            return (
              <div
                key={`${card.title}-${idx}`}
                className={cn(
                  'flex flex-col overflow-hidden rounded-2xl border theme-shadow',
                  isHighlighted
                    ? 'border-(--brand-accent) bg-black/35 glass-blur'
                    : 'border-white/15 bg-(--brand-glass-bg) glass-blur'
                )}
              >
                <div
                  className={cn(
                    'px-6 py-4 text-center',
                    isHighlighted
                      ? 'bg-(--brand-accent) text-(--brand-text-dark)'
                      : 'bg-white/10 text-white'
                  )}
                >
                  <h3 className="text-lg font-bold">{card.title}</h3>
                </div>

                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                  <div className="flex items-baseline justify-center gap-1">
                    {card.originalPrice ? (
                      <span className="text-2xl font-medium text-white/55 line-through tabular-nums">
                        {card.originalPrice}
                      </span>
                    ) : (
                      <span className="text-3xl font-bold text-white tabular-nums">
                        {card.price}
                      </span>
                    )}
                    {card.period ? (
                      <span className="text-sm font-light text-white/70">{card.period}</span>
                    ) : null}
                  </div>

                  {card.promoTitle ? (
                    <p className="mt-4 text-xs font-bold uppercase tracking-wider text-(--brand-accent)">
                      {card.promoTitle}
                    </p>
                  ) : null}
                  {card.promoPrice ? (
                    <p className="mt-1 text-4xl font-extrabold text-white tabular-nums">
                      {card.promoPrice}
                    </p>
                  ) : null}

                  {card.bullets?.length > 0 ? (
                    <ul className="mt-5 space-y-2 text-sm text-white/85">
                      {card.bullets.map((b, bi) => (
                        <li key={bi}>{b}</li>
                      ))}
                    </ul>
                  ) : null}

                  {card.footnotes?.length ? (
                    <div className="mt-5 space-y-2 text-xs leading-relaxed text-white/70">
                      {card.footnotes.map((fn, fi) => (
                        <p key={fi}>{fn}</p>
                      ))}
                    </div>
                  ) : null}

                  {card.ctaLabel ? (
                    isHash ? (
                      <button
                        type="button"
                        onClick={() => handleAnchorOrNavigate(card.ctaUrl)}
                        className="mt-6 rounded-full bg-(--brand-cta) px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) cursor-pointer"
                      >
                        {card.ctaLabel}
                      </button>
                    ) : (
                      <a
                        href={card.ctaUrl || '#landing-auth-card'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 rounded-full bg-(--brand-cta) px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
                      >
                        {card.ctaLabel}
                      </a>
                    )
                  ) : null}

                  {card.transferInfo ? (
                    <div className="mt-5 w-full whitespace-pre-line rounded-xl border border-white/15 bg-black/25 p-3 text-left text-[11px] leading-relaxed text-white/75">
                      {card.transferInfo}
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== 4. COMPARISON TABLE ===== */}
      <section className="mx-auto max-w-6xl px-4 md:px-0 py-10 md:py-16">
        <h2 className="mb-6 text-center text-3xl font-bold text-white">
          {content.comparisonTitle}
        </h2>

        <div className="overflow-x-auto rounded-2xl border border-white/15 bg-black/20 glass-blur">
          <table className="w-full min-w-[560px] text-center text-sm text-white">
            <thead>
              <tr className="border-b border-white/15 bg-white/5 text-xs uppercase tracking-wider text-white/85">
                <th className="w-[40%] px-4 py-3.5 text-left font-semibold" />
                <th className="w-[20%] px-3 py-3.5 font-semibold">{content.colOtherLabel}</th>
                <th className="w-[20%] px-3 py-3.5 font-semibold">{content.colCompetitorLabel}</th>
                <th className="w-[20%] px-3 py-3.5 font-bold text-(--brand-accent)">{content.colUsLabel}</th>
              </tr>
            </thead>
            <tbody>
              {content.comparisonRows.map((row, ri) => (
                <tr
                  key={`${row.label}-${ri}`}
                  className={cn(
                    'border-b border-white/10 last:border-b-0',
                    ri % 2 === 0 ? 'bg-white/5' : 'bg-white/10'
                  )}
                >
                  <th scope="row" className="px-4 py-3 text-left font-medium">
                    <span>{row.label}</span>
                    {row.badge ? (
                      <span className="ml-2 inline-block rounded-full bg-(--brand-accent) px-2 py-0.5 text-[10px] font-bold uppercase text-(--brand-text-dark) align-middle">
                        {row.badge}
                      </span>
                    ) : null}
                    {row.sublabel ? (
                      <span className="mt-0.5 block text-xs font-light text-white/70">
                        {row.sublabel}
                      </span>
                    ) : null}
                  </th>
                  <td className="px-3 py-3">
                    <ComparisonIcon value={row.other} />
                  </td>
                  <td className="px-3 py-3">
                    <ComparisonIcon value={row.competitor} />
                  </td>
                  <td className="px-3 py-3">
                    <ComparisonIcon value={row.us} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== 5. FINAL CTA ===== */}
      <section className="mx-auto max-w-3xl px-4 py-14 md:py-20 text-center space-y-5">
        <h2 className="text-3xl font-bold text-white">{content.finalCtaTitle}</h2>
        <p className="text-base sm:text-lg text-white/85">{content.finalCtaSubtitle}</p>
        {content.finalCtaButtonUrl?.startsWith('#') ? (
          <button
            type="button"
            onClick={() => handleAnchorOrNavigate(content.finalCtaButtonUrl)}
            className="inline-flex items-center gap-2 rounded-full bg-(--brand-cta) px-8 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) cursor-pointer"
          >
            <span>{content.finalCtaButtonLabel}</span>
          </button>
        ) : (
          <a
            href={content.finalCtaButtonUrl || '#landing-auth-card'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-(--brand-cta) px-8 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
          >
            <span>{content.finalCtaButtonLabel}</span>
          </a>
        )}
      </section>
    </div>
  )
}
