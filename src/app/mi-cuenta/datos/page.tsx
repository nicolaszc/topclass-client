'use client'

import { Suspense, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheckCircle, faSpinner } from '@fortawesome/free-solid-svg-icons'
import AccountShell from '@/components/account/AccountShell'
import { useAuth } from '@/context/AuthContext'
import type { AuthUser } from '@/interfaces/auth'

function DatosContent() {
  const searchParams = useSearchParams()
  const { user, needsPasswordSetup, setUserState } = useAuth()
  const isSetupMode =
    needsPasswordSetup || searchParams.get('setupPassword') === '1'
  const nextPath = searchParams.get('next') || '/mi-cuenta'

  const [firstNameDraft, setFirstNameDraft] = useState<string | null>(null)
  const [lastNameDraft, setLastNameDraft] = useState<string | null>(null)
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passSaving, setPassSaving] = useState(false)
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const firstName = firstNameDraft !== null ? firstNameDraft : user?.firstName ?? ''
  const lastName = lastNameDraft !== null ? lastNameDraft : user?.lastName ?? ''
  const phone = phoneDraft !== null ? phoneDraft : user?.phone ?? ''

  const handleProfileSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setProfileMsg(null)
    setProfileSaving(true)
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
        }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        user?: AuthUser
        message?: string
      }
      if (!res.ok || !data.user) {
        setProfileMsg({ ok: false, text: data.message || 'No se pudieron guardar tus datos.' })
        return
      }
      setUserState(data.user, needsPasswordSetup)
      setProfileMsg({ ok: true, text: 'Datos actualizados correctamente.' })
    } catch {
      setProfileMsg({ ok: false, text: 'Error de conexión.' })
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setPassMsg(null)
    if (newPassword.length < 8) {
      setPassMsg({ ok: false, text: 'La nueva contraseña debe tener al menos 8 caracteres.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPassMsg({ ok: false, text: 'Las contraseñas no coinciden.' })
      return
    }

    setPassSaving(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string }
      if (!res.ok) {
        setPassMsg({ ok: false, text: data.message || 'No se pudo actualizar tu contraseña.' })
        return
      }
      if (user) {
        setUserState(user, false)
      }
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPassMsg({ ok: true, text: 'Contraseña guardada correctamente.' })
    } catch {
      setPassMsg({ ok: false, text: 'Error de conexión.' })
    } finally {
      setPassSaving(false)
    }
  }

  return (
    <AccountShell title="Mis datos y contraseña">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-start">
        {/* Password form first when coming from first purchase onboarding */}
        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-xl bg-(--brand-glass-bg) p-6 space-y-4 glass-blur"
        >
          <h2 className="text-lg font-semibold">
            {isSetupMode ? 'Define tu contraseña personal' : 'Cambiar contraseña'}
          </h2>
          {isSetupMode && (
            <p className="rounded-lg border border-(--brand-form-warning-border) bg-(--brand-form-warning-bg) px-3.5 py-2.5 text-xs text-(--brand-form-warning-text)">
              ¡Bienvenido! Creamos tu cuenta automáticamente con tu compra. Elige tu contraseña para volver a entrar cuando quieras.
            </p>
          )}

          {!isSetupMode && (
            <div>
              <label htmlFor="acc-cur-pass" className="mb-1.5 block text-xs font-medium">
                Contraseña actual
              </label>
              <input
                id="acc-cur-pass"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white focus:border-(--brand-form-focus) focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="acc-new-pass" className="mb-1.5 block text-xs font-medium">
              Nueva contraseña (mín. 8 caracteres)
            </label>
            <input
              id="acc-new-pass"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white focus:border-(--brand-form-focus) focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="acc-confirm-pass" className="mb-1.5 block text-xs font-medium">
              Repetir nueva contraseña
            </label>
            <input
              id="acc-confirm-pass"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white focus:border-(--brand-form-focus) focus:outline-none"
            />
          </div>

          {passMsg && (
            <div
              className={
                passMsg.ok
                  ? 'rounded-lg border border-(--brand-form-success-border) bg-(--brand-form-success-bg) px-3.5 py-2.5 text-xs text-(--brand-form-success-text) space-y-2'
                  : 'rounded-lg border border-(--brand-form-error-border) bg-(--brand-form-error-bg) px-3.5 py-2.5 text-xs text-(--brand-form-error-text)'
              }
            >
              <p className="flex items-center gap-1.5">
                {passMsg.ok && <FontAwesomeIcon icon={faCheckCircle} />}
                <span>{passMsg.text}</span>
              </p>
              {passMsg.ok && nextPath && (
                <Link
                  href={nextPath}
                  className="inline-flex rounded-full bg-(--brand-cta) px-4 py-1.5 text-xs font-semibold text-white hover:bg-(--brand-cta-hover)"
                >
                  Ir a ver mi contenido
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={passSaving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-(--brand-cta) px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) cursor-pointer disabled:opacity-60"
          >
            {passSaving && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
            <span>Guardar contraseña</span>
          </button>
        </form>

        {/* Profile details */}
        <form
          onSubmit={handleProfileSubmit}
          className="rounded-xl bg-(--brand-glass-bg) p-6 space-y-4 glass-blur"
        >
          <h2 className="text-lg font-semibold">Datos personales</h2>

          <div>
            <label htmlFor="acc-email" className="mb-1.5 block text-xs font-medium">
              Correo electrónico
            </label>
            <input
              id="acc-email"
              type="email"
              disabled
              value={user?.email ?? ''}
              className="w-full rounded-lg border border-white/15 bg-black/15 px-3.5 py-2.5 text-sm text-white/65"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="acc-first" className="mb-1.5 block text-xs font-medium">
                Nombre
              </label>
              <input
                id="acc-first"
                type="text"
                required
                minLength={2}
                value={firstName}
                onChange={(e) => setFirstNameDraft(e.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white focus:border-(--brand-form-focus) focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="acc-last" className="mb-1.5 block text-xs font-medium">
                Apellido
              </label>
              <input
                id="acc-last"
                type="text"
                value={lastName}
                onChange={(e) => setLastNameDraft(e.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white focus:border-(--brand-form-focus) focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="acc-phone" className="mb-1.5 block text-xs font-medium">
              Teléfono / WhatsApp
            </label>
            <input
              id="acc-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhoneDraft(e.target.value)}
              className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2.5 text-sm text-white focus:border-(--brand-form-focus) focus:outline-none"
            />
          </div>

          {profileMsg && (
            <p
              className={
                profileMsg.ok
                  ? 'rounded-lg border border-(--brand-form-success-border) bg-(--brand-form-success-bg) px-3.5 py-2 text-xs text-(--brand-form-success-text)'
                  : 'rounded-lg border border-(--brand-form-error-border) bg-(--brand-form-error-bg) px-3.5 py-2 text-xs text-(--brand-form-error-text)'
              }
            >
              {profileMsg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={profileSaving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-black/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black/45 cursor-pointer disabled:opacity-60"
          >
            {profileSaving && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
            <span>Guardar datos</span>
          </button>
        </form>
      </div>
    </AccountShell>
  )
}

export default function MiCuentaDatosPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-5xl px-4 py-16 text-center text-white/75">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin text-xl" />
        </section>
      }
    >
      <DatosContent />
    </Suspense>
  )
}
