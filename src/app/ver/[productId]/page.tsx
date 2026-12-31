'use client'

import { useParams } from 'next/navigation'
import dynamic from 'next/dynamic'

const SecureVideoPlayer = dynamic(
  () => import('@/components/player/SecureVideoPlayer'),
  { ssr: false }
)

/**
 * Standalone protected viewer (headless equivalent of the legacy `[topclass_secure_content]` shortcode).
 * Accessible to logged-in buyer/creator/admin OR via optional master password in Site Config.
 */
export default function ProtectedViewerPage() {
  const params = useParams<{ productId: string }>()
  const productId = Number(params?.productId || 0)

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 md:px-6 md:py-16">
      {productId > 0 ? (
        <SecureVideoPlayer productId={productId} allowPasscode />
      ) : (
        <p className="text-center text-sm text-white/75">ID de video inválido.</p>
      )}
    </section>
  )
}
