'use client'

import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faCopy } from '@fortawesome/free-solid-svg-icons'
import { faTelegram, faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { cn } from '@/lib/utils'

function FooterQrInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'idle' | 'copied' | 'link-copied'>('idle')
  const [origin, setOrigin] = useState('')
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    const setClientOrigin = () => setOrigin(window.location.origin)
    setClientOrigin()
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const queryString = searchParams.toString()
  const currentPath = queryString ? `${pathname}?${queryString}` : pathname
  const qrApiUrl = `/api/qr?path=${encodeURIComponent(currentPath)}`
  const fullUrl = origin ? `${origin}${currentPath}` : currentPath

  const resetLater = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setStatus('idle')
      timerRef.current = null
    }, 4000)
  }, [])

  const handleCopyQr = useCallback(async () => {
    try {
      const res = await fetch(qrApiUrl)
      if (!res.ok) throw new Error('QR fetch failed')
      const blob = await res.blob()

      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ])
        setStatus('copied')
        resetLater()
        return
      }
      throw new Error('ClipboardItem unsupported')
    } catch {
      try {
        await navigator.clipboard.writeText(fullUrl)
        setStatus('link-copied')
        resetLater()
      } catch {
        // Ignore clipboard permission errors silently
      }
    }
  }, [qrApiUrl, fullUrl, resetLater])

  const shareText = 'Mira esto en TopClass:'
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText}\n${fullUrl}`)}`
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(fullUrl)}&text=${encodeURIComponent(shareText)}`

  const statusLabel =
    status === 'copied'
      ? '¡QR copiado!'
      : status === 'link-copied'
        ? 'Enlace copiado'
        : 'Click para copiar QR'

  return (
    <div className="mb-8 flex flex-col items-center gap-2.5 text-center text-white">
      <button
        type="button"
        onClick={handleCopyQr}
        aria-label="Copiar código QR de esta página"
        title="Click para copiar la imagen del QR"
        className={cn(
          'group relative overflow-hidden rounded-md bg-white p-1.5 shadow-md transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer',
          status !== 'idle' && 'ring-2 ring-(--brand-accent)'
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrApiUrl}
          alt="Código QR de esta página"
          width={112}
          height={112}
          loading="lazy"
          decoding="async"
          className="block h-28 w-28"
        />
      </button>

      <button
        type="button"
        onClick={handleCopyQr}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer',
          status !== 'idle'
            ? 'bg-(--brand-accent) text-(--brand-bg-dark) dark:text-white'
            : 'bg-white/10 text-white/90 hover:bg-white/20'
        )}
      >
        <FontAwesomeIcon
          icon={status !== 'idle' ? faCheck : faCopy}
          className="text-[10px]"
        />
        <span>{statusLabel}</span>
      </button>

      <div className="flex items-center gap-2 text-xs text-white/80">
        <span>o compartir por</span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartir esta página por WhatsApp"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#25D366] transition"
        >
          <FontAwesomeIcon icon={faWhatsapp} className="text-sm" />
        </a>
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartir esta página por Telegram"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#229ED9] transition"
        >
          <FontAwesomeIcon icon={faTelegram} className="text-sm" />
        </a>
      </div>
    </div>
  )
}

export default function FooterQr() {
  return (
    <Suspense fallback={<div className="mb-8 h-45" aria-hidden="true" />}>
      <FooterQrInner />
    </Suspense>
  )
}
