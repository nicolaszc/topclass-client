import type { ComponentType, CSSProperties } from 'react'
import dynamic from 'next/dynamic'
import type { AnimationSlot } from '@/lib/theme'

export interface RegisteredAnimationProps {
  blendMode?: CSSProperties['mixBlendMode']
  opacity?: number
}

export interface AnimationRegistryEntry {
  slot: AnimationSlot
  Component: ComponentType<RegisteredAnimationProps>
}

const SmokeAnimation = dynamic<RegisteredAnimationProps>(
  () => import('@/components/ui/animations/SmokeAnimation'),
  { ssr: false }
)

const BackgroundAnimation = dynamic<RegisteredAnimationProps>(
  () => import('@/components/ui/animations/BackgroundAnimation'),
  { ssr: false }
)

const BubblesAnimation = dynamic<RegisteredAnimationProps>(
  () => import('@/components/ui/animations/BubblesAnimation'),
  { ssr: false }
)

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
