'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'framer-motion'
import ProviderCard from '@/components/showcase/ProviderCard'
import { providers as defaultProviders } from '@/data/providers'

const MoodViewerModal = dynamic(
  () => import('@/components/showcase/MoodViewerModal'),
  { ssr: false }
)
import type { Provider } from '@/interfaces/provider'
import type { ProviderMoodEntry } from '@/interfaces/home'
import { cn } from '@/lib/utils'

const GRID_COLS_CLASS: Record<number, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-5',
  6: 'md:grid-cols-6',
  7: 'md:grid-cols-7',
  8: 'md:grid-cols-8',
  9: 'md:grid-cols-9',
}

interface Props {
  count?: number
  context?: string
  items?: Provider[]
  moodEntries?: ProviderMoodEntry[]
  imageDurationSec?: number
  videoMaxDurationSec?: number
  rotateIntervalMs?: number
}

function moodEntryToCardProvider(entry: ProviderMoodEntry): Provider {
  return {
    id: entry.providerId,
    slug: entry.slug,
    name: entry.name,
    title: entry.name,
    location: entry.location,
    availability: entry.availability,
    image: entry.image,
    services: [],
    categories: [],
    description: '',
    featured: true,
  }
}

export default function FeaturedProviders({
  count = 9,
  context,
  items,
  moodEntries,
  imageDurationSec = 7,
  videoMaxDurationSec = 15,
  rotateIntervalMs,
}: Props) {
  const hasMoods = Boolean(moodEntries && moodEntries.length > 0)

  const pool = useMemo<Provider[]>(() => {
    if (moodEntries && moodEntries.length > 0) {
      return moodEntries.map(moodEntryToCardProvider)
    }
    return items ?? defaultProviders.filter((p) => p.featured)
  }, [moodEntries, items])

  const [batchIndex, setBatchIndex] = useState(0)
  const [activeMoodIndex, setActiveMoodIndex] = useState<number | null>(null)

  const totalBatches = pool.length > 0 ? Math.ceil(pool.length / count) : 0
  const canRotate = Boolean(rotateIntervalMs && rotateIntervalMs > 0 && totalBatches > 1)
  const isViewerOpen = activeMoodIndex !== null

  useEffect(() => {
    if (!canRotate || !rotateIntervalMs || isViewerOpen) return

    const timer = window.setInterval(() => {
      setBatchIndex((prev) => (prev + 1) % totalBatches)
    }, rotateIntervalMs)

    return () => window.clearInterval(timer)
  }, [canRotate, rotateIntervalMs, totalBatches, batchIndex, isViewerOpen])

  if (pool.length === 0) return null

  const safeBatch = totalBatches > 0 ? batchIndex % totalBatches : 0
  const start = safeBatch * count

  const visibleSlots: Array<{ provider: Provider; poolIndex: number }> = []
  const take = Math.min(count, pool.length)
  for (let offset = 0; offset < take; offset++) {
    const poolIndex = (start + offset) % pool.length
    visibleSlots.push({ provider: pool[poolIndex], poolIndex })
  }

  return (
    <>
      <div className={cn(context === 'section' ? 'mx-auto max-w-7xl pt-10 px-3 md:px-6 overflow-x-auto scrollbar-hide' : '')}>
        <div className="overflow-x-visible snap-x snap-mandatory">
          <AnimatePresence mode="wait">
            <motion.div
              key={safeBatch}
              initial={canRotate ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className={cn(
                'flex md:grid',
                GRID_COLS_CLASS[count] ?? 'md:grid-cols-9',
                'md:gap-6 md:px-0'
              )}
            >
              {visibleSlots.map(({ provider, poolIndex }, slotIdx) => (
                <div
                  key={`${provider.id}-${slotIdx}`}
                  className={cn(
                    'provider-mood snap-start min-w-29 last:min-w-28 md:min-w-0 pe-4 last:pe-3',
                    `mood-${provider.slug}`
                  )}
                >
                  <ProviderCard
                    provider={provider}
                    featured
                    onMoodClick={hasMoods ? () => setActiveMoodIndex(poolIndex) : undefined}
                  />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {canRotate && (
        <div
          className="my-4 flex items-center justify-center gap-1"
          role="tablist"
          aria-label="Tandas de moods"
        >
          {Array.from({ length: totalBatches }, (_, i) => {
            const isActive = i === safeBatch
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ver moods ${i + 1} de ${totalBatches}`}
                onClick={() => setBatchIndex(i)}
                className="p-1.5 flex items-center justify-center cursor-pointer"
              >
                <span
                  className={cn(
                    'block h-2 rounded-full transition-all duration-300 ease-out',
                    isActive
                      ? 'w-7 bg-(--brand-accent) shadow-sm'
                      : 'w-2 bg-white/45 hover:bg-white/75'
                  )}
                />
              </button>
            )
          })}
        </div>
      )}

      {hasMoods && moodEntries && activeMoodIndex !== null && (
        <MoodViewerModal
          entries={moodEntries}
          activeProviderIndex={activeMoodIndex}
          imageDurationSec={imageDurationSec}
          videoMaxDurationSec={videoMaxDurationSec}
          onProviderChange={(nextIdx) => {
            setActiveMoodIndex(nextIdx)
            const nextBatch = Math.floor(nextIdx / count)
            if (nextBatch !== safeBatch) {
              setBatchIndex(nextBatch)
            }
          }}
          onClose={() => setActiveMoodIndex(null)}
        />
      )}
    </>
  )
}
