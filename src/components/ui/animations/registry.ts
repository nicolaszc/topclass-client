import type { ComponentType, CSSProperties } from 'react'
import BubblesAnimation from '@/components/ui/animations/BubblesAnimation'
import SmokeAnimation from '@/components/ui/animations/SmokeAnimation'
import BackgroundAnimation from '@/components/ui/animations/BackgroundAnimation'
import type { AnimationSlot } from '@/lib/theme'

export interface RegisteredAnimationProps {
  blendMode?: CSSProperties['mixBlendMode']
  opacity?: number
}

export interface AnimationRegistryEntry {
  slot: AnimationSlot
  Component: ComponentType<RegisteredAnimationProps>
}

export const ANIMATION_REGISTRY: Record<string, AnimationRegistryEntry> = {
  smoke: {
    slot: 'body',
    Component: SmokeAnimation,
  },
  circuits: {
    slot: 'body',
    Component: BackgroundAnimation,
  },
  bubbles: {
    slot: 'main',
    Component: BubblesAnimation,
  },
}
