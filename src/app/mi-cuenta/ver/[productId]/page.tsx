'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons'
import AccountShell from '@/components/account/AccountShell'

const SecureVideoPlayer = dynamic(
  () => import('@/components/player/SecureVideoPlayer'),
  { ssr: false }
)

export default function MiCuentaVerVideoPage() {
  const params = useParams<{ productId: string }>()
  const productId = Number(params?.productId || 0)

  return (
    <AccountShell title="Reproductor privado">
      <div className="mb-5">
        <Link
          href="/mi-cuenta"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 transition hover:text-white"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="text-[10px]" />
          <span>Volver a Mis contenidos</span>
        </Link>
      </div>

      {productId > 0 ? (
        <SecureVideoPlayer productId={productId} />
      ) : (
        <p className="text-sm text-white/75">ID de video inválido.</p>
      )}
    </AccountShell>
  )
}
