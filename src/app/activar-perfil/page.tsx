import type { Metadata } from 'next'
import { Suspense } from 'react'
import ActivateProfileClient from '@/components/campaigns/ActivateProfileClient'
import { fetchCampaignLanding } from '@/lib/api'

export const metadata: Metadata = {
  title: 'Activa tu perfil',
  robots: { index: false, follow: false },
}

export default async function ActivateProfilePage() {
  const landing = await fetchCampaignLanding()

  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm text-white/80">
          Cargando landing...
        </div>
      }
    >
      <ActivateProfileClient landing={landing} />
    </Suspense>
  )
}
