'use client'

import type { CSSProperties } from 'react'

export interface BackgroundAnimationProps {
  blendMode?: CSSProperties['mixBlendMode']
  opacity?: number
}

export default function SmokeAnimation({
  blendMode = 'difference',
  opacity = 0.8,
}: BackgroundAnimationProps) {
  return (
    <div
      className="smoke-wrapper h-full w-full z-0 pointer-events-none"
      style={{
        mixBlendMode: blendMode,
      }}
    >
      <video
        id="smoke"
        className="bkg-video"
        autoPlay
        loop
        muted
        playsInline
        style={{ opacity }}
      >
        <source
          src="https://trans.topclassclub.com/wp-content/themes/topclass/assets/video/smoke.mp4"
          type="video/mp4"
        />
      </video>
    </div>
  )
}
