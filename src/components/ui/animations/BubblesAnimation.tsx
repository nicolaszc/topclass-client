'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

export interface BackgroundAnimationProps {
  blendMode?: CSSProperties['mixBlendMode']
  opacity?: number
}

export default function BubblesAnimation({
  blendMode = 'normal',
  opacity = 1,
}: BackgroundAnimationProps) {
  const bubblesRef = useRef<HTMLDivElement>(null)
  const [speeds, setSpeeds] = useState<number[]>([])

  useEffect(() => {
    const height = bubblesRef.current?.clientHeight ?? 0

    setSpeeds(
      Array.from({ length: 10 }, () => {
        const rndInt = Math.floor(Math.random() * 6) + 1
        return Math.round(height / 350 + rndInt)
      }),
    )
  }, [])

  return (
    <div
      id="bubbles"
      className="absolute bottom-0 h-full w-full overflow-hidden pointer-events-none"
      ref={bubblesRef}
      style={{
        mixBlendMode: blendMode,
        opacity,
      }}
    >
      {Array.from({ length: 10 }, (_, i) => (
        <div
          key={i}
          className={`bubble x${i + 1}`}
          data-speed={speeds[i]}
        />
      ))}
    </div>
  )
}
