import type { Metadata } from 'next'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleXmark } from '@fortawesome/free-solid-svg-icons'

export const metadata: Metadata = {
  title: 'Pago no completado – TopClassClub',
  robots: { index: false, follow: false },
}

export default function ErrorPagoPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-14 text-white">
      <div className="rounded-xl bg-(--brand-glass-bg) p-8 text-center glass-blur">
        <FontAwesomeIcon
          icon={faCircleXmark}
          className="mb-3 text-4xl text-(--brand-form-error-text)"
        />
        <h1 className="text-2xl font-semibold">El pago no se completó</h1>
        <p className="mt-2 text-sm text-white/80">
          No se realizó ningún cargo. Mantuvimos tu carrito guardado para que puedas intentarlo nuevamente cuando quieras.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/checkout"
            className="inline-flex items-center justify-center rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
          >
            Reintentar pago
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-black/25 px-6 py-3 text-sm font-medium text-white transition hover:bg-black/40"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  )
}
