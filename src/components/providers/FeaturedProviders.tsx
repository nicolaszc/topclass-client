'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ProviderCard from '@/components/providers/ProviderCard'
import { providers as defaultProviders } from '@/data/providers'
import type { Provider } from '@/interfaces/provider'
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
  rotateIntervalMs?: number
}

export default function FeaturedProviders({
  count = 9,
  context,
  items,
  rotateIntervalMs,
}: Props) {
  const pool = items ?? defaultProviders.filter((p) => p.featured)
  const [batchIndex, setBatchIndex] = useState(0)

  const totalBatches = pool.length > 0 ? Math.ceil(pool.length / count) : 0
  const canRotate = Boolean(rotateIntervalMs && rotateIntervalMs > 0 && totalBatches > 1)

  useEffect(() => {
    if (!canRotate || !rotateIntervalMs) return

    const timer = window.setInterval(() => {
      setBatchIndex((prev) => (prev + 1) % totalBatches)
    }, rotateIntervalMs)

    return () => window.clearInterval(timer)
  }, [canRotate, rotateIntervalMs, totalBatches, batchIndex])

  if (pool.length === 0) return null

  const safeBatch = totalBatches > 0 ? batchIndex % totalBatches : 0
  const start = safeBatch * count
  let visible = pool.slice(start, start + count)

  // Wrap around when the last batch is shorter than `count` so the row stays full
  if (visible.length < count && pool.length >= count) {
    visible = [...visible, ...pool.slice(0, count - visible.length)]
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
              {visible.map((provider) => (
                <div
                  key={provider.id}
                  className="provider-mood snap-start min-w-29 last:min-w-28 md:min-w-0 pe-4 last:pe-3"
                >
                  <ProviderCard provider={provider} featured />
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
                      ? 'w-7 bg-[#6ecdff] shadow-sm'
                      : 'w-2 bg-white/45 hover:bg-white/75'
                  )}
                />
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
