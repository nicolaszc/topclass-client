
import HomeGrid from '@/components/home/HomeGrid'
import { fetchProvidersSummary } from '@/lib/api'

export default async function HomePage() {
  const providers = await fetchProvidersSummary()

  return (
    <>
      <HomeGrid providers={providers} />
    </>
  )
}
