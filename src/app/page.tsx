
import HomeGrid from '@/components/showcase/HomeGrid'
import {
  fetchHeroBanners,
  fetchMoods,
  fetchProvidersSummary,
  fetchSiteConfig,
  isSlugHidden,
} from '@/lib/api'
import { composeHomeShowcase } from '@/lib/homeShowcase'

export default async function HomePage() {
  const [siteConfig, providersRaw, moodsRaw, heroBannersRaw] = await Promise.all([
    fetchSiteConfig(),
    fetchProvidersSummary(),
    fetchMoods(),
    fetchHeroBanners(),
  ])

  const hiddenSlugs = siteConfig.visibility.hiddenSlugs
  const providers = hiddenSlugs.length
    ? providersRaw.filter((p) => !isSlugHidden(p.slug, hiddenSlugs))
    : providersRaw

  const moodsData =
    moodsRaw && hiddenSlugs.length
      ? {
          ...moodsRaw,
          providers: moodsRaw.providers.filter((m) => !isSlugHidden(m.slug, hiddenSlugs)),
        }
      : moodsRaw

  const heroBannersData =
    heroBannersRaw && hiddenSlugs.length
      ? {
          ...heroBannersRaw,
          providerBanners: heroBannersRaw.providerBanners.filter(
            (b) => !isSlugHidden(b.providerSlug, hiddenSlugs)
          ),
        }
      : heroBannersRaw

  const initialShowcase = composeHomeShowcase(
    providers,
    moodsData,
    heroBannersData,
    true
  )

  return (
    <>
      <HomeGrid
        providers={providers}
        moodsData={moodsData}
        heroBannersData={heroBannersData}
        initialShowcase={initialShowcase}
      />
    </>
  )
}
