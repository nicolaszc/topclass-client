'use client'

import { useEffect, useMemo } from 'react'
import ProvidersGrid from '@/components/showcase/ProvidersGrid'
import FeaturedProviders from '@/components/showcase/FeaturedProviders'
import { useUI } from '@/context/UIContext'
import { useSearch } from '@/context/SearchContext'
import type { Provider } from '@/interfaces/provider'
import type { HeroBannersPayload, MoodsPayload } from '@/interfaces/home'
import {
  MOODS_COUNT,
  composeHomeShowcase,
  type HomeShowcase,
} from '@/lib/homeShowcase'

const MOODS_ROTATE_MS = 60_000

interface Props {
  providers: Provider[]
  moodsData?: MoodsPayload | null
  heroBannersData?: HeroBannersPayload | null
  initialShowcase?: HomeShowcase
}

export default function HomeGrid({
  providers,
  moodsData,
  heroBannersData,
  initialShowcase,
}: Props) {
  const { actions } = useUI()
  const { hasActiveFilters, filteredProviders } = useSearch()

  const showcase = useMemo<HomeShowcase>(
    () =>
      initialShowcase ??
      composeHomeShowcase(providers, moodsData, heroBannersData, false),
    [initialShowcase, providers, moodsData, heroBannersData]
  )

  useEffect(() => {
    actions.setHomeHeroSlides(showcase.heroSlides)
    return () => {
      actions.setHomeHeroSlides(null)
    }
  }, [showcase.heroSlides, actions])

  return (
    <>
      <section className="relative z-1">
        <FeaturedProviders
          context="section"
          count={MOODS_COUNT}
          items={showcase.moodPool}
          moodEntries={showcase.moodEntries}
          imageDurationSec={moodsData?.imageDurationSec ?? 7}
          videoMaxDurationSec={moodsData?.videoMaxDurationSec ?? 15}
          rotateIntervalMs={MOODS_ROTATE_MS}
        />
      </section>

      <section id="home-models" className="relative mt-0 z-1" data-grid-sentinel>
        <ProvidersGrid
          key={hasActiveFilters ? 'home-filtered' : 'home'}
          providers={hasActiveFilters ? filteredProviders : showcase.orderedCards}
          title=""
          showActiveFiltersBar={hasActiveFilters}
          showAll={hasActiveFilters}
        />
      </section>
    </>
  )
}
