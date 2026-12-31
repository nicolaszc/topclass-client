'use client'

import { useState } from 'react'
import { formatPrice } from '@/lib/utils'

interface Props {
  minBound: number
  maxBound: number
  minValue: number | null
  maxValue: number | null
  onChange: (min: number | null, max: number | null) => void
}

export default function PriceRangeSlider({
  minBound,
  maxBound,
  minValue,
  maxValue,
  onChange,
}: Props) {
  const safeMin =
    minValue !== null ? Math.max(minBound, Math.min(minValue, maxBound)) : minBound
  const safeMax =
    maxValue !== null ? Math.min(maxBound, Math.max(maxValue, minBound)) : maxBound

  const [draft, setDraft] = useState<{ min: number; max: number } | null>(null)

  const localMin = draft ? draft.min : safeMin
  const localMax = draft ? draft.max : safeMax

  if (maxBound <= 0 || minBound >= maxBound) {
    if (minBound > 0) {
      return (
        <p className="text-xs text-white/75">
          Precio único: <strong className="text-white">CLP$ {formatPrice(minBound)}</strong>
        </p>
      )
    }
    return null
  }

  const range = maxBound - minBound
  const step = range < 20000 ? 1000 : 5000
  const leftPct = Math.max(0, Math.min(100, ((localMin - minBound) / range) * 100))
  const rightPct = Math.max(0, Math.min(100, ((localMax - minBound) / range) * 100))

  const commit = (nextMin: number, nextMax: number) => {
    setDraft(null)
    onChange(nextMin > minBound ? nextMin : null, nextMax < maxBound ? nextMax : null)
  }

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-xs text-white/85">
        <span className="rounded-md bg-(--brand-glass-active-bg) px-2 py-1 font-medium tabular-nums">
          ${formatPrice(localMin)}
        </span>
        <span className="text-white/40">—</span>
        <span className="rounded-md bg-(--brand-glass-active-bg) px-2 py-1 font-medium tabular-nums">
          ${formatPrice(localMax)}
        </span>
      </div>

      <div className="relative flex h-6 items-center">
        {/* Track background */}
        <div className="h-1.5 w-full rounded-full bg-white/20" />
        {/* Active range fill */}
        <div
          className="absolute h-1.5 rounded-full bg-(--brand-cta)"
          style={{
            left: `${leftPct}%`,
            width: `${Math.max(0, rightPct - leftPct)}%`,
          }}
        />

        {/* Min thumb */}
        <input
          type="range"
          min={minBound}
          max={maxBound}
          step={step}
          value={localMin}
          aria-label="Precio mínimo"
          onChange={(e) => {
            const val = Math.min(Number(e.target.value), localMax)
            setDraft({ min: val, max: localMax })
          }}
          onPointerUp={() => commit(localMin, localMax)}
          onKeyUp={() => commit(localMin, localMax)}
          onBlur={() => {
            if (draft) commit(draft.min, draft.max)
          }}
          className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-(--brand-cta) [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-(--brand-cta) [&::-moz-range-thumb]:cursor-pointer"
        />

        {/* Max thumb */}
        <input
          type="range"
          min={minBound}
          max={maxBound}
          step={step}
          value={localMax}
          aria-label="Precio máximo"
          onChange={(e) => {
            const val = Math.max(Number(e.target.value), localMin)
            setDraft({ min: localMin, max: val })
          }}
          onPointerUp={() => commit(localMin, localMax)}
          onKeyUp={() => commit(localMin, localMax)}
          onBlur={() => {
            if (draft) commit(draft.min, draft.max)
          }}
          className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-(--brand-cta) [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-(--brand-cta) [&::-moz-range-thumb]:cursor-pointer"
        />
      </div>
    </div>
  )
}
