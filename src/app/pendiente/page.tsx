import type { Metadata } from 'next'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faClock } from '@fortawesome/free-solid-svg-icons'

export const metadata: Metadata = {
  title: 'Pago pendiente – TopClassClub',
  robots: { index: false, follow: false },
}

export default function PendientePage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-14 text-white">
      <div className="rounded-xl bg-(--brand-glass-bg) p-8 text-center glass-blur">
        <FontAwesomeIcon
          icon={faClock}
          className="mb-3 text-4xl text-(--brand-form-warning-text)"
        />
        <h1 className="text-2xl font-semibold">Tu pago está pendiente</h1>
        <p className="mt-2 text-sm text-white/80">
          Mercado Pago está verificando tu transacción. Apenas sea aprobada, tu orden se completará automáticamente y recibirás la confirmación en tu correo.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center rounded-full bg-(--brand-cta) px-6 py-3 text-sm font-semibold text-white transition hover:bg-(--brand-cta-hover)"
        >
          Volver al inicio
        </Link>
      </div>
    </section>
  )
}
