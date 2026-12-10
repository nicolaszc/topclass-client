'use client'

import { useEffect, useRef, useState } from 'react'

export default function BubblesAnimation() {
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
    <>

      <div id="bubbles" className="absolute bottom-0 h-full w-full overflow-hidden" ref={bubblesRef}>
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={`bubble x${i + 1}`}
            data-speed={speeds[i]}
          />
        ))}
      </div>
      
    </>
  )
}