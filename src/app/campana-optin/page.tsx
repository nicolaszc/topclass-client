import type { Metadata } from 'next'
import { Suspense } from 'react'
import CampaignOptinClient from '@/components/campaigns/CampaignOptinClient'

export const metadata: Metadata = {
  title: 'Confirmar participación en campaña',
  robots: { index: false, follow: false },
}

export default function CampaignOptinPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm opacity-80">
          Cargando invitación...
        </div>
      }
    >
      <CampaignOptinClient />
    </Suspense>
  )
}
