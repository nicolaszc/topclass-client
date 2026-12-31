'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faClock, faPlay, faPlayCircle, faSpinner } from '@fortawesome/free-solid-svg-icons'
import AccountShell from '@/components/account/AccountShell'
import { useAuth } from '@/context/AuthContext'
import type { PurchasedContentItem } from '@/interfaces/auth'

export default function MiCuentaContenidosPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<PurchasedContentItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch('/api/auth/my-content', { cache: 'no-store' })
        const data = (await res.json().catch(() => ({}))) as {
          items?: PurchasedContentItem[]
        }
        if (!cancelled) {
          setItems(Array.isArray(data.items) ? data.items : [])
        }
      } catch {
        if (!cancelled) setItems([])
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
    <AccountShell title="Mis contenidos">
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-(--brand-glass-bg) p-12 text-sm text-white/75 glass-blur">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
          <span>Cargando tus videos...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl bg-(--brand-glass-bg) p-10 text-center glass-blur">
          <FontAwesomeIcon icon={faPlayCircle} className="mb-3 text-3xl text-(--brand-accent)" />
          <h2 className="text-lg font-semibold">Aún no tienes videos comprados</h2>
          <p className="mt-1.5 text-sm text-white/75">
            Cuando compres contenido exclusivo en cualquier perfil, aparecerá listo para reproducir aquí.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-full bg-(--brand-cta) px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
          >
            Explorar perfiles
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.productId}
              href={`/mi-cuenta/ver/${item.productId}`}
              className="group overflow-hidden rounded-xl bg-(--brand-glass-bg) transition hover:brightness-110 glass-blur"
            >
              <div className="relative aspect-3/4 w-full overflow-hidden bg-(--brand-bg-dark)">
                {item.thumb ? (
                  <Image
                    src={item.thumb}
                    alt={item.title}
                    width={300}
                    height={400}
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl text-white/50">
                    <FontAwesomeIcon icon={faPlay} />
                  </div>
                )}

                <span className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition group-hover:opacity-100">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-(--brand-cta) text-white shadow-lg">
                    <FontAwesomeIcon icon={faPlay} className="ms-0.5" />
                  </span>
                </span>

                {item.duration && (
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">
                    <FontAwesomeIcon icon={faClock} className="text-[10px]" />
                    <span>{item.duration}</span>
                  </span>
                )}
              </div>

              <div className="p-3">
                <p className="line-clamp-2 text-sm font-semibold leading-tight">{item.title}</p>
                <p className="mt-1 truncate text-xs text-white/70">{item.authorName}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AccountShell>
  )
}
