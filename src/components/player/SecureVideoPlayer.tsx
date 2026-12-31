'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import Hls from 'hls.js'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCalendarDays,
  faClock,
  faExpand,
  faLock,
  faSpinner,
  faUser,
  faVideo,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '@/context/AuthContext'
import type { StreamMetaPayload } from '@/interfaces/auth'
import { cn } from '@/lib/utils'

interface Props {
  productId: number
  allowPasscode?: boolean
}

type PublicStreamMeta = Omit<StreamMetaPayload, 'hlsBaseUrl'>

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '—'
  const total = Math.round(sec)
  const mins = Math.floor(total / 60)
  const rem = total % 60
  return `${mins}:${String(rem).padStart(2, '0')}`
}

export default function SecureVideoPlayer({ productId, allowPasscode = false }: Props) {
  const { openAuthDrawer } = useAuth()
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [meta, setMeta] = useState<PublicStreamMeta | null>(null)
  const [masterUrl, setMasterUrl] = useState<string | null>(null)
  const [captionsUrl, setCaptionsUrl] = useState<string | null>(null)

  const [passcode, setPasscode] = useState('')
  const [unlocking, setUnlocking] = useState(false)
  const [unlockError, setUnlockError] = useState<string | null>(null)

  const [liveDuration, setLiveDuration] = useState<number>(0)
  const [activeCaption, setActiveCaption] = useState<string>('')

  useEffect(() => {
    let cancelled = false
    const loadMeta = async () => {
      try {
        const res = await fetch(`/api/stream/${productId}/meta`, { cache: 'no-store' })
        const data = (await res.json().catch(() => ({}))) as {
          authorized?: boolean
          meta?: PublicStreamMeta
          masterUrl?: string
          captionsUrl?: string
          message?: string
        }
        if (cancelled) return

        if (res.ok && data.authorized && data.meta && data.masterUrl) {
          setAuthorized(true)
          setMeta(data.meta)
          setMasterUrl(data.masterUrl)
          setCaptionsUrl(data.captionsUrl ?? null)
        } else {
          setAuthorized(false)
          setErrorMsg(data.message || 'No tienes acceso a este contenido.')
        }
      } catch {
        if (!cancelled) {
          setErrorMsg('No se pudo cargar el reproductor.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadMeta()
    return () => {
      cancelled = true
    }
  }, [productId])

  // Attach hls.js (withCredentials: true so CloudFront Signed Cookies are sent on every chunk)
  useEffect(() => {
    const videoEl = videoRef.current
    if (!authorized || !masterUrl || !videoEl) return

    let hls: Hls | null = null

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        xhrSetup: (xhr) => {
          xhr.withCredentials = true
        },
      })
      hls.loadSource(masterUrl)
      hls.attachMedia(videoEl)
    } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = masterUrl
    }

    return () => {
      if (hls) {
        hls.destroy()
      }
    }
  }, [authorized, masterUrl])

  const handlePasscodeSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setUnlockError(null)
    if (!passcode.trim()) return

    setUnlocking(true)
    try {
      const res = await fetch(`/api/stream/${productId}/meta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcode.trim() }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        authorized?: boolean
        meta?: PublicStreamMeta
        masterUrl?: string
        captionsUrl?: string
        message?: string
      }

      if (res.ok && data.authorized && data.meta && data.masterUrl) {
        setAuthorized(true)
        setMeta(data.meta)
        setMasterUrl(data.masterUrl)
        setCaptionsUrl(data.captionsUrl ?? null)
        setErrorMsg(null)
      } else {
        setUnlockError(data.message || 'Clave incorrecta.')
      }
    } catch {
      setUnlockError('Error de conexión. Intenta nuevamente.')
    } finally {
      setUnlocking(false)
    }
  }

  const handleTimeUpdate = () => {
    const el = videoRef.current
    if (!el || !meta) return
    const t = el.currentTime
    const dur = el.duration > 0 ? el.duration : meta.durationSec

    if (meta.introCaption && t >= 0.8 && t <= 6) {
      setActiveCaption((prev) => (prev === meta.introCaption ? prev : meta.introCaption))
    } else if (meta.outroCaption && dur > 12 && t >= dur - 6 && t <= dur - 0.5) {
      setActiveCaption((prev) => (prev === meta.outroCaption ? prev : meta.outroCaption))
    } else {
      setActiveCaption((prev) => (prev === '' ? prev : ''))
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 rounded-xl bg-(--brand-glass-bg) p-8 text-sm text-white/80 glass-blur">
        <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
        <span>Validando acceso al video...</span>
      </div>
    )
  }

  if (!authorized || !meta) {
    return (
      <div className="mx-auto max-w-md rounded-xl bg-(--brand-glass-bg) p-7 text-center text-white glass-blur space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-black/25 text-xl text-(--brand-accent)">
          <FontAwesomeIcon icon={faLock} />
        </div>
        <h2 className="text-lg font-semibold">Contenido protegido</h2>
        <p className="text-xs text-white/75">
          {errorMsg || 'Inicia sesión con la cuenta que realizó la compra para ver este video.'}
        </p>

        <button
          type="button"
          onClick={() => openAuthDrawer({ mode: 'login', redirectTo: `/mi-cuenta/ver/${productId}` })}
          className="inline-flex w-full items-center justify-center rounded-full bg-(--brand-cta) px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) cursor-pointer"
        >
          Iniciar sesión
        </button>

        {allowPasscode && (
          <form onSubmit={handlePasscodeSubmit} className="border-t border-white/15 pt-4 space-y-3 text-left">
            <label htmlFor="video-passcode" className="block text-xs font-medium text-white/80">
              ¿Tienes una clave de acceso privado?
            </label>
            <input
              id="video-passcode"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Ingresa la clave"
              className="w-full rounded-lg border border-white/20 bg-black/25 px-3.5 py-2 text-sm text-white placeholder:text-white/45 focus:border-(--brand-form-focus) focus:outline-none"
            />
            {unlockError && (
              <p className="text-xs text-(--brand-form-error-text)">{unlockError}</p>
            )}
            <button
              type="submit"
              disabled={unlocking}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-black/30 px-5 py-2 text-xs font-semibold text-white transition hover:bg-black/45 cursor-pointer disabled:opacity-60"
            >
              {unlocking && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
              <span>Desbloquear con clave</span>
            </button>
          </form>
        )}
      </div>
    )
  }

  const isPortrait = meta.orientation === 'portrait'
  const displayDuration = formatSeconds(liveDuration > 0 ? liveDuration : meta.durationSec)

  return (
    <div
      className={cn(
        'mx-auto grid gap-6 items-start',
        isPortrait ? 'max-w-3xl md:grid-cols-12' : 'max-w-4xl grid-cols-1'
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-xl bg-black shadow-2xl select-none',
          isPortrait ? 'md:col-span-6 aspect-3/4' : 'w-full aspect-video'
        )}
        onContextMenu={(e) => e.preventDefault()}
      >
        <video
          ref={videoRef}
          controls
          playsInline
          preload="metadata"
          poster={meta.thumb ?? undefined}
          controlsList="nodownload"
          disablePictureInPicture
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration
            if (Number.isFinite(d) && d > 0) setLiveDuration(d)
          }}
          onTimeUpdate={handleTimeUpdate}
          className="h-full w-full object-contain bg-black"
        >
          {captionsUrl && (
            <track
              kind="captions"
              src={captionsUrl}
              srcLang="es"
              label="Créditos"
              default
            />
          )}
        </video>

        {/* Live branded intro/outro overlay (updates retroactively without reprocessing AWS) */}
        {activeCaption && (
          <div className="pointer-events-none absolute inset-x-0 bottom-14 flex justify-center px-4">
            <span className="rounded-full bg-black/65 px-4 py-1.5 text-xs md:text-sm font-semibold text-white backdrop-blur-xs shadow-lg">
              {activeCaption}
            </span>
          </div>
        )}
      </div>

      <div
        className={cn(
          'rounded-xl bg-(--brand-glass-bg) p-5 text-white space-y-2.5 text-sm glass-blur',
          isPortrait ? 'md:col-span-6' : 'w-full'
        )}
      >
        <h1 className="text-lg font-semibold leading-snug mb-3">{meta.title}</h1>

        <p className="flex items-center gap-2 text-white/85">
          <FontAwesomeIcon icon={faUser} className="w-4 text-(--brand-accent)" />
          <span className="font-medium">Creadora:</span>
          {meta.authorSlug ? (
            <Link href={`/modelo/${meta.authorSlug}`} className="underline hover:text-(--brand-accent)">
              {meta.authorName}
            </Link>
          ) : (
            <span>{meta.authorName}</span>
          )}
        </p>

        <p className="flex items-center gap-2 text-white/85">
          <FontAwesomeIcon icon={faClock} className="w-4 text-(--brand-accent)" />
          <span className="font-medium">Duración:</span>
          <span className="tabular-nums">{displayDuration}</span>
        </p>

        <p className="flex items-center gap-2 text-white/85">
          <FontAwesomeIcon icon={faCalendarDays} className="w-4 text-(--brand-accent)" />
          <span className="font-medium">Publicado:</span>
          <span>{meta.publishedAt}</span>
        </p>

        <p className="flex items-center gap-2 text-white/85">
          <FontAwesomeIcon icon={faExpand} className="w-4 text-(--brand-accent)" />
          <span className="font-medium">Resolución:</span>
          <span>
            {meta.width}x{meta.height}
          </span>
        </p>

        <p className="flex items-center gap-2 pt-2 text-xs text-white/60 border-t border-white/15">
          <FontAwesomeIcon icon={faVideo} className="w-4" />
          <span>Reproducción protegida con cookies firmadas de CloudFront.</span>
        </p>
      </div>
    </div>
  )
}
