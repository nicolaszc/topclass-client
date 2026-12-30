import type { Metadata } from 'next'
import CheckoutView from '@/components/checkout/CheckoutView'

export const metadata: Metadata = {
  title: 'Checkout – TopClassClub',
  robots: { index: false, follow: false },
}

export default function CheckoutPage() {
  return <CheckoutView />
}
