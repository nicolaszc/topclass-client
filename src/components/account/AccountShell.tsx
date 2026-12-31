'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRightFromBracket,
  faGear,
  faLock,
  faPlayCircle,
  faReceipt,
  faSpinner,
  faUserShield,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'

interface Props {
  children: React.ReactNode
  title?: string
}

const NAV_ITEMS = [
  { href: '/mi-cuenta', label: 'Mis contenidos', icon: faPlayCircle },
  { href: '/mi-cuenta/compras', label: 'Mis compras', icon: faReceipt },
  { href: '/mi-cuenta/datos', label: 'Mis datos', icon: faGear },
]

export default function AccountShell({ children, title }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading, openAuthDrawer, logout } = useAuth()

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 text-center text-white/80">
        <FontAwesomeIcon icon={faSpinner} className="animate-spin text-2xl" />
        <p className="mt-2 text-sm">Cargando tu cuenta...</p>
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-md px-4 py-16 text-center text-white">
        <div className="rounded-xl bg-(--brand-glass-bg) p-8 space-y-4 glass-blur">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-black/25 text-xl text-(--brand-accent)">
            <FontAwesomeIcon icon={faLock} />
          </div>
          <h1 className="text-xl font-semibold">Zona privada</h1>
          <p className="text-sm text-white/75">
            Inicia sesión para ver tus contenidos comprados, revisar tus órdenes o actualizar tus datos.
          </p>
          <button
            type="button"
            onClick={() => openAuthDrawer({ mode: 'login', redirectTo: pathname })}
            className="inline-flex w-full items-center justify-center rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover) cursor-pointer"
          >
            Iniciar sesión
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-12 text-white">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-(--brand-accent)">
            Mi cuenta · {user.displayName}
          </p>
          {title && <h1 className="mt-1 text-2xl md:text-3xl font-semibold">{title}</h1>}
        </div>

        <div className="flex items-center gap-2">
          {user.wpAdminUrl && (
            <a
              href={user.wpAdminUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs font-medium text-white transition hover:bg-black/40"
            >
              <FontAwesomeIcon icon={faUserShield} />
              <span>Panel WP</span>
            </a>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout()
              router.push('/')
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-(--brand-glass-bg) px-4 py-2 text-xs font-medium text-white transition hover:bg-(--brand-glass-hover-bg) cursor-pointer glass-blur"
          >
            <FontAwesomeIcon icon={faArrowRightFromBracket} />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Minimal 3-tab navigation */}
      <nav className="mb-8 flex flex-wrap gap-2 border-b border-white/15 pb-3" aria-label="Navegación de cuenta">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/mi-cuenta'
              ? pathname === '/mi-cuenta' || pathname.startsWith('/mi-cuenta/ver')
              : pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition',
                isActive
                  ? 'bg-(--brand-cta) text-white'
                  : 'bg-(--brand-glass-bg) text-white/80 hover:bg-(--brand-glass-hover-bg) hover:text-white glass-blur'
              )}
            >
              <FontAwesomeIcon icon={item.icon} className="text-xs" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {children}
    </section>
  )
}
