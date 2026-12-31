import type { Metadata } from 'next'
import { Suspense } from 'react'
import ActivateProfileClient from '@/components/campaigns/ActivateProfileClient'
import { fetchCampaignLanding } from '@/lib/api'

export const metadata: Metadata = {
  title: 'Por qué elegirnos',
  description: 'Conoce todas las herramientas, ventajas y planes para destacar tu perfil.',
}

export default async function WhyUsPage() {
  const landing = await fetchCampaignLanding()

  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm text-white/80">
          Cargando...
        </div>
      }
    >
      <ActivateProfileClient landing={landing} />
    </Suspense>
  )
}
