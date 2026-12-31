'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRightFromBracket,
  faGear,
  faPlayCircle,
  faReceipt,
  faSpinner,
  faUser,
  faUserShield,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '@/context/AuthContext'
import type { AuthUser } from '@/interfaces/auth'
import { cn } from '@/lib/utils'

export default function AuthDrawer() {
  const router = useRouter()
  const {
    user,
    drawerOpen,
    drawerMode,
    prefilledEmail,
    redirectTo,
    closeAuthDrawer,
    setDrawerMode,
    setUserState,
    logout,
  } = useAuth()

  const [emailDraft, setEmailDraft] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const emailValue = emailDraft !== null ? emailDraft : prefilledEmail

  useEffect(() => {
    if (!drawerOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuthDrawer()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen, closeAuthDrawer])

  const handleClose = () => {
    setError(null)
    setPassword('')
    setEmailDraft(null)
    closeAuthDrawer()
  }

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailValue.trim(), password }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        user?: AuthUser
        wpSsoUrl?: string | null
        message?: string
      }
      if (!res.ok || !data.user) {
        setError(data.message || 'Correo o contraseña incorrectos.')
        return
      }
      setUserState(data.user, false)
      setPassword('')
      setEmailDraft(null)
      closeAuthDrawer()

      const shouldOpenWpAdmin =
        Boolean(data.wpSsoUrl) &&
        (data.user.isAdmin || data.user.isVendor || Boolean(data.user.wpAdminUrl)) &&
        (!redirectTo || redirectTo === '/mi-cuenta')

      if (shouldOpenWpAdmin && data.wpSsoUrl) {
        window.location.assign(data.wpSsoUrl)
        return
      }

      router.push(redirectTo || '/mi-cuenta')
    } catch {
      setError('Error de conexión. Intenta nuevamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailValue.trim(),
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        user?: AuthUser
        message?: string
      }
      if (!res.ok || !data.user) {
        setError(data.message || 'No se pudo crear tu cuenta.')
        return
      }
      setUserState(data.user, false)
      setPassword('')
      setFirstName('')
      setLastName('')
      setEmailDraft(null)
      closeAuthDrawer()
      router.push(redirectTo || '/mi-cuenta')
    } catch {
      setError('Error de conexión. Intenta nuevamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    handleClose()
    router.push('/')
  }

  return (
    <div
      id="auth-offcanvas"
      aria-hidden={!drawerOpen}
      className={cn(
        'fixed inset-0 z-80 flex justify-start transition-opacity duration-300',
        drawerOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      )}
    >
      {/* Left offcanvas panel: full screen mobile, ~1/4 desktop, mirrors FastCartDrawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mi cuenta"
        className={cn(
          'gradient flex h-dvh w-full flex-col text-white shadow-2xl transition-transform duration-300 ease-out md:w-1/4 md:min-w-88 md:max-w-105',
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FontAwesomeIcon icon={faUser} className="text-base text-(--brand-accent)" />
            <h2 className="text-lg font-semibold leading-none">
              {user ? 'Mi cuenta' : drawerMode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar panel de cuenta"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-(--brand-glass-bg) text-white transition hover:bg-(--brand-glass-hover-bg) cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="text-lg" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {user ? (
            <div className="space-y-4">
              <div className="rounded-lg bg-(--brand-glass-bg) p-4 glass-blur">
                <p className="text-xs uppercase tracking-wider text-(--brand-accent)">Sesión activa</p>
                <p className="mt-1 text-lg font-semibold truncate">{user.displayName}</p>
                <p className="text-xs text-white/75 truncate">{user.email}</p>
              </div>

              <nav className="space-y-2">
                <Link
                  href="/mi-cuenta"
                  onClick={handleClose}
                  className="flex items-center gap-3 rounded-lg bg-(--brand-glass-bg) px-4 py-3 text-sm font-medium transition hover:bg-(--brand-glass-hover-bg) glass-blur"
                >
                  <FontAwesomeIcon icon={faPlayCircle} className="text-(--brand-accent)" />
                  <span>Mis contenidos</span>
                </Link>
                <Link
                  href="/mi-cuenta/compras"
                  onClick={handleClose}
                  className="flex items-center gap-3 rounded-lg bg-(--brand-glass-bg) px-4 py-3 text-sm font-medium transition hover:bg-(--brand-glass-hover-bg) glass-blur"
                >
                  <FontAwesomeIcon icon={faReceipt} className="text-(--brand-accent)" />
                  <span>Mis compras</span>
                </Link>
                <Link
                  href="/mi-cuenta/datos"
                  onClick={handleClose}
                  className="flex items-center gap-3 rounded-lg bg-(--brand-glass-bg) px-4 py-3 text-sm font-medium transition hover:bg-(--brand-glass-hover-bg) glass-blur"
                >
                  <FontAwesomeIcon icon={faGear} className="text-(--brand-accent)" />
                  <span>Mis datos y contraseña</span>
                </Link>
                {user.wpAdminUrl && (
                  <a
                    href={user.wpAdminUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border border-white/20 bg-black/20 px-4 py-3 text-sm font-medium transition hover:bg-black/35"
                  >
                    <FontAwesomeIcon icon={faUserShield} className="text-(--brand-accent)" />
                    <span>Panel WordPress</span>
                  </a>
                )}
              </nav>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-1.5 rounded-full bg-black/25 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setDrawerMode('login')
                  }}
                  className={cn(
                    'rounded-full py-2 text-xs font-semibold transition cursor-pointer',
                    drawerMode === 'login' ? 'bg-(--brand-cta) text-white' : 'text-white/75 hover:text-white'
                  )}
                >
                  Ingresar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setDrawerMode('register')
                  }}
                  className={cn(
                    'rounded-full py-2 text-xs font-semibold transition cursor-pointer',
                    drawerMode === 'register' ? 'bg-(--brand-cta) text-white' : 'text-white/75 hover:text-white'
                  )}
                >
                  Registrarse
                </button>
              </div>

              {error && (
                <div className="rounded-lg border border-(--brand-form-error-border) bg-(--brand-form-error-bg) px-3.5 py-2.5 text-xs text-(--brand-form-error-text)">
                  {error}
                </div>
              )}

              {drawerMode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label htmlFor="auth-login-email" className="mb-1.5 block text-xs font-medium">
                      Correo electrónico o usuario
                    </label>
                    <input
                      id="auth-login-email"
                      type="text"
                      required
                      autoComplete="username"
                      value={emailValue}
                      onChange={(e) => setEmailDraft(e.target.value)}
                      placeholder="tu@correo.com o usuario"
                      className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-login-password" className="mb-1.5 block text-xs font-medium">
                      Contraseña
                    </label>
                    <input
                      id="auth-login-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
                    <span>Entrar</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="auth-reg-first" className="mb-1.5 block text-xs font-medium">
                        Nombre *
                      </label>
                      <input
                        id="auth-reg-first"
                        type="text"
                        required
                        minLength={2}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Nombre"
                        className="w-full rounded-lg border border-white/20 bg-black/25 px-3 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-reg-last" className="mb-1.5 block text-xs font-medium">
                        Apellido
                      </label>
                      <input
                        id="auth-reg-last"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Opcional"
                        className="w-full rounded-lg border border-white/20 bg-black/25 px-3 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="auth-reg-email" className="mb-1.5 block text-xs font-medium">
                      Correo electrónico *
                    </label>
                    <input
                      id="auth-reg-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={emailValue}
                      onChange={(e) => setEmailDraft(e.target.value)}
                      placeholder="tu@correo.com"
                      className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-reg-password" className="mb-1.5 block text-xs font-medium">
                      Contraseña (mín. 8 caracteres) *
                    </label>
                    <input
                      id="auth-reg-password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
                    <span>Crear cuenta</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {user && (
          <div className="border-t border-white/15 px-5 py-4">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-glass-bg) px-5 py-2.5 text-sm font-medium text-white transition hover:bg-(--brand-glass-hover-bg) cursor-pointer glass-blur"
            >
              <FontAwesomeIcon icon={faArrowRightFromBracket} className="text-xs" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        )}
      </aside>

      {/* Clickable backdrop on desktop */}
      <button
        type="button"
        aria-label="Cerrar panel de cuenta"
        tabIndex={drawerOpen ? 0 : -1}
        onClick={handleClose}
        className="hidden md:block flex-1 bg-black/50 backdrop-blur-xs cursor-pointer"
      />
    </div>
  )
}
