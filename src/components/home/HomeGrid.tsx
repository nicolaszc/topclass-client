'use client'

import { useEffect, useState } from 'react'
import ProvidersGrid from '@/components/providers/ProvidersGrid'
import FeaturedProviders from '@/components/providers/FeaturedProviders'
import type { Provider } from '@/interfaces/provider'
import { shuffleArray } from '@/lib/utils'

const MOODS_COUNT = 9
const MOODS_ROTATE_MS = 60_000

interface Props {
  providers: Provider[]
}

function buildMoodPool(cards: Provider[], count: number): Provider[] {
  const firstIds = new Set(cards.slice(0, count).map((p) => p.id))
  const others = cards.filter((p) => !firstIds.has(p.id))
  const overlap = cards.slice(0, count)
  return [...others, ...overlap]
}

export default function HomeGrid({ providers }: Props) {
  // Deterministic initial state for SSR/hydration safety (still avoids overlapping the first 9 cards)
  const [orderedCards, setOrderedCards] = useState<Provider[]>(providers)
  const [moodPool, setMoodPool] = useState<Provider[]>(() =>
    buildMoodPool(providers, MOODS_COUNT)
  )

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const shuffledCards = shuffleArray(providers)
      const firstIds = new Set(shuffledCards.slice(0, MOODS_COUNT).map((p) => p.id))
      const others = shuffleArray(providers.filter((p) => !firstIds.has(p.id)))
      const overlap = shuffleArray(shuffledCards.slice(0, MOODS_COUNT))

      setOrderedCards(shuffledCards)
      setMoodPool([...others, ...overlap])
    })

    return () => window.cancelAnimationFrame(id)
  }, [providers])

  return (
    <>
      <section className="relative z-1">
        <FeaturedProviders
          context="section"
          count={MOODS_COUNT}
          items={moodPool}
          rotateIntervalMs={MOODS_ROTATE_MS}
        />
      </section>

      <section id="home-models" className="relative mt-0 z-1" data-grid-sentinel>
        <ProvidersGrid
          key="home"
          providers={orderedCards}
          title=""
        />
      </section>
    </>
  )
}
