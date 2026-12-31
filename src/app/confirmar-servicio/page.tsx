import type { Metadata } from 'next'
import ServiceConfirmView from '@/components/checkout/ServiceConfirmView'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Confirmar servicio – TopClassClub',
  robots: { index: false, follow: false },
}

interface Props {
  searchParams: Promise<{
    order?: string
    role?: string
    token?: string
  }>
}

export default async function ConfirmarServicioPage({ searchParams }: Props) {
  const params = await searchParams
  const orderId = Number(params.order || 0)
  const role = params.role === 'vendor' ? 'vendor' : 'customer'
  const token = typeof params.token === 'string' ? params.token.trim() : ''

  return (
    <section className="mx-auto max-w-xl px-4 py-12 md:py-16">
      <ServiceConfirmView orderId={orderId} role={role} token={token} mode="page" />
    </section>
  )
}
