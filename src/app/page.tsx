
import HomeGrid from '@/components/showcase/HomeGrid'
import {
  fetchHeroBanners,
  fetchMoods,
  fetchProvidersSummary,
} from '@/lib/api'

export default async function HomePage() {
  const [providers, moodsData, heroBannersData] = await Promise.all([
    fetchProvidersSummary(),
    fetchMoods(),
    fetchHeroBanners(),
  ])

  return (
    <>
      <HomeGrid
        providers={providers}
        moodsData={moodsData}
        heroBannersData={heroBannersData}
      />
    </>
  )
}
