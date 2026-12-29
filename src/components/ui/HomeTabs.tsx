'use client'

import { useEffect, useState } from 'react'
import { useUIVisible, useUI, type IntersectRule } from '@/context/UIContext'
import { cn } from '@/lib/utils'

type HomeSection = 'models' | 'content'

interface Props {
  intersect?: IntersectRule[]
}

export default function HomeTabs({ intersect }: Props) {
  const { state } = useUI()
  const { isMobile } = useUIVisible(intersect)
  const [activeSection, setActiveSection] = useState<HomeSection>('models')

  useEffect(() => {
    const updateActiveSection = () => {
      const contentEl = document.getElementById('home-content')
      if (!contentEl) {
        setActiveSection('models')
        return
      }
      const isContentActive =
        contentEl.getBoundingClientRect().top <= window.innerHeight * 0.45
      setActiveSection(isContentActive ? 'content' : 'models')
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)
    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [])

  const scrollToSection = (section: HomeSection) => {
    const targetId = section === 'models' ? 'home-models' : 'home-content'
    const el = document.getElementById(targetId)
    if (!el) return

    const headerHeight =
      document.querySelector<HTMLElement>('header')?.getBoundingClientRect()
        .height ?? 0
    const top = Math.max(
      0,
      window.scrollY + el.getBoundingClientRect().top - headerHeight
    )
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const advancedOpen = state.advancedSearchOpen
  const tabY = advancedOpen ? 'translate-y-[-530%]' : 'translate-y-0'

  return (
    <div
      className={cn(
        'fixed top-[62svh] bottom-auto md:top-auto md:bottom-[30%] left-0 z-50 rotate-90 origin-bottom-left',
        'transition-transform ease-out',
        isMobile ? 'translate-y-0' : tabY
      )}
    >
      <button
        type="button"
        onClick={() => scrollToSection('models')}
        aria-current={activeSection === 'models' ? 'location' : undefined}
        className={cn(
          'px-4 h-9 text-white text-xs font-extralight rounded-t-md cursor-pointer backdrop-blur-sm transition-colors',
          activeSection === 'models'
            ? 'hidden md:inline-block bg-(--blur-light-bg)/15 md:bg-black/12.5'
            : 'inline-block bg-(--blur-light-bg)/15 hover:bg-white/25'
        )}
      >
        Modelos
      </button>
      <button
        type="button"
        onClick={() => scrollToSection('content')}
        aria-current={activeSection === 'content' ? 'location' : undefined}
        className={cn(
          'px-4 h-9 md:ms-2 text-white text-xs font-extralight rounded-t-md cursor-pointer backdrop-blur-sm transition-colors',
          activeSection === 'content'
            ? 'hidden md:inline-block bg-(--blur-light-bg)/15 md:bg-black/12.5'
            : 'inline-block bg-(--blur-light-bg)/15 hover:bg-white/25'
        )}
      >
        Contenido
      </button>
    </div>
  )
}