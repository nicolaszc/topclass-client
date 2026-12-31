import type { Metadata } from 'next'
import { Suspense } from 'react'
import ActivateProfileClient from '@/components/campaigns/ActivateProfileClient'

export const metadata: Metadata = {
  title: 'Activar perfil',
  robots: { index: false, follow: false },
}

export default function ActivateProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm opacity-80">
          Cargando invitación...
        </div>
      }
    >
      <ActivateProfileClient />
    </Suspense>
  )
}
