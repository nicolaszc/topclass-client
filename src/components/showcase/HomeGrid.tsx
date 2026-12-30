'use client'

import { useEffect, useState } from 'react'
import ProvidersGrid from '@/components/showcase/ProvidersGrid'
import FeaturedProviders from '@/components/showcase/FeaturedProviders'
import { useUI } from '@/context/UIContext'
import { useSearch } from '@/context/SearchContext'
import type { Provider } from '@/interfaces/provider'
import type {
  HeroBannerSlide,
  HeroBannersPayload,
  MoodsPayload,
  ProviderMoodEntry,
} from '@/interfaces/home'
import { shuffleArray } from '@/lib/utils'

const MOODS_COUNT = 9
const MOODS_ROTATE_MS = 60_000

interface Props {
  providers: Provider[]
  moodsData?: MoodsPayload | null
  heroBannersData?: HeroBannersPayload | null
}

function buildMoodPool(cards: Provider[], count: number): Provider[] {
  const firstIds = new Set(cards.slice(0, count).map((p) => p.id))
  const others = cards.filter((p) => !firstIds.has(p.id))
  const overlap = cards.slice(0, count)
  return [...others, ...overlap]
}

interface HomeShowcase {
  heroSlides: HeroBannerSlide[] | null
  moodEntries: ProviderMoodEntry[]
  moodPool: Provider[]
  orderedCards: Provider[]
}

function composeHeroSlides(
  heroBannersData: HeroBannersPayload | null | undefined,
  randomize: boolean
): { slides: HeroBannerSlide[] | null; heroProviderIds: Set<number> } {
  const heroProviderIds = new Set<number>()
  if (!heroBannersData) {
    return { slides: null, heroProviderIds }
  }

  const maxSlides = Math.max(1, heroBannersData.maxSlides || 5)
  const adminPool = (heroBannersData.adminBanners ?? []).slice(0, maxSlides)
  const providerSource = heroBannersData.providerBanners ?? []
  const providerPool = randomize ? shuffleArray(providerSource) : [...providerSource]

  const slots: Array<HeroBannerSlide | null> = Array.from({ length: maxSlides }, () => null)
  const unplacedAdmin: HeroBannerSlide[] = []

  // Place admin banners into explicit 1-based positions first
  for (const banner of adminPool) {
    const pos = typeof banner.position === 'number' ? banner.position : 0
    if (pos >= 1 && pos <= maxSlides && slots[pos - 1] === null) {
      slots[pos - 1] = banner
    } else {
      unplacedAdmin.push(banner)
    }
  }

  // Fill remaining slots with auto/colliding admin banners first
  for (const banner of unplacedAdmin) {
    const emptyIdx = slots.findIndex((s) => s === null)
    if (emptyIdx === -1) break
    slots[emptyIdx] = banner
  }

  // Fill open slots with eligible random provider banners
  let vendorIdx = 0
  for (let i = 0; i < maxSlides; i++) {
    if (slots[i] !== null) continue
    if (vendorIdx >= providerPool.length) break
    const chosen = providerPool[vendorIdx++]
    slots[i] = chosen
    if (typeof chosen.providerId === 'number') {
      heroProviderIds.add(chosen.providerId)
    }
  }

  const slides = slots.filter((s): s is HeroBannerSlide => s !== null)
  return {
    slides: slides.length > 0 ? slides : null,
    heroProviderIds,
  }
}

function composeHomeShowcase(
  providers: Provider[],
  moodsData: MoodsPayload | null | undefined,
  heroBannersData: HeroBannersPayload | null | undefined,
  randomize: boolean
): HomeShowcase {
  // 1. Hero slides (admin + random vendors up to maxSlides)
  const { slides: heroSlides, heroProviderIds } = composeHeroSlides(
    heroBannersData,
    randomize
  )

  // 2. Moods pool (Batch 1 avoids repeating Hero vendors when possible)
  const rawMoods = moodsData?.providers ?? []
  let moodEntries: ProviderMoodEntry[] = []
  let firstBatchMoodIds = new Set<number>()

  if (rawMoods.length > 0) {
    const nonHeroMoods = rawMoods.filter((m) => !heroProviderIds.has(m.providerId))
    const heroMoods = rawMoods.filter((m) => heroProviderIds.has(m.providerId))
    const orderedNonHero = randomize ? shuffleArray(nonHeroMoods) : nonHeroMoods
    const orderedHero = randomize ? shuffleArray(heroMoods) : heroMoods
    moodEntries = [...orderedNonHero, ...orderedHero]
    firstBatchMoodIds = new Set(moodEntries.slice(0, MOODS_COUNT).map((m) => m.providerId))
  }

  // 3. Home cards order (top rows avoid repeating Hero vendors and Batch 1 Moods)
  const avoidTopIds = new Set<number>([...heroProviderIds, ...firstBatchMoodIds])
  const freshForTop = providers.filter((p) => !avoidTopIds.has(p.id))
  const overlapWithShowcase = providers.filter((p) => avoidTopIds.has(p.id))
  const orderedCards = [
    ...(randomize ? shuffleArray(freshForTop) : freshForTop),
    ...(randomize ? shuffleArray(overlapWithShowcase) : overlapWithShowcase),
  ]

  // Fallback moodPool (only used when moodsData has no entries)
  const moodPool = rawMoods.length > 0 ? [] : buildMoodPool(orderedCards, MOODS_COUNT)

  return {
    heroSlides,
    moodEntries,
    moodPool,
    orderedCards,
  }
}

export default function HomeGrid({ providers, moodsData, heroBannersData }: Props) {
  const { actions } = useUI()
  const { hasActiveFilters, filteredProviders } = useSearch()

  // Deterministic initial state for SSR/hydration safety
  const [showcase, setShowcase] = useState<HomeShowcase>(() =>
    composeHomeShowcase(providers, moodsData, heroBannersData, false)
  )

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const next = composeHomeShowcase(providers, moodsData, heroBannersData, true)
      setShowcase(next)
      actions.setHomeHeroSlides(next.heroSlides)
    })

    return () => {
      window.cancelAnimationFrame(id)
    }
  }, [providers, moodsData, heroBannersData, actions])

  useEffect(() => {
    return () => {
      actions.setHomeHeroSlides(null)
    }
  }, [actions])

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
