'use client'

import { useSiteConfig } from '@/context/SiteConfigContext'
import { useUI } from '@/context/UIContext'
import { ANIMATION_REGISTRY } from '@/components/ui/animations/registry'
import type { AnimationSlot } from '@/lib/theme'

interface Props {
  slot: AnimationSlot
}

export default function BackgroundAnimationsLayer({ slot }: Props) {
  const siteConfig = useSiteConfig()
  const { state } = useUI()
  const slotCfg = siteConfig.animations[slot]

  const enabledForDevice = state.isMobile ? slotCfg.mobile : slotCfg.desktop
  if (!enabledForDevice || !slotCfg.effects.length) {
    return null
  }

  return (
    <>
      {slotCfg.effects.map((effectKey) => {
        const entry = ANIMATION_REGISTRY[effectKey]
        if (!entry || entry.slot !== slot) return null
        const { Component } = entry
        return (
          <Component
            key={effectKey}
            blendMode={slotCfg.blendMode}
            opacity={slotCfg.opacity}
          />
        )
      })}
    </>
  )
}
