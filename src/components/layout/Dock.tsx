// src/components/ui/Dock.tsx
'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import ThemeSwitch from '@/components/ui/ThemeSwitch'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEllipsisV, faAngleUp, faSearch, faSliders, faUser } from '@fortawesome/free-solid-svg-icons'
import { faEnvelope } from '@fortawesome/free-regular-svg-icons'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'

import { useUIVisible, useUI, type IntersectRule } from '@/context/UIContext'
import { useAuth } from '@/context/AuthContext'
import { dockMotionStyle } from "@/lib/uiMotion"
import { dockRootMotionStyle } from "@/lib/uiMotion"
import { dockPhaseDelayStyle } from "@/lib/uiMotion"

interface Props {
  intersect?: IntersectRule[]
}

export default function Dock({ intersect }: Props) {
  const { state, actions } = useUI()
  const { openAuthDrawer } = useAuth()
  const { visible, isMobile } = useUIVisible(intersect)
  const peek = state.mobileSearchPeek
  const open = state.dockOpen
  //const searchOpen = state.advancedSearchOpen
  // Sentinel: SOLO controla hint (peek) en mobile, con gates anti-flash
  useEffect(() => {
    if (!isMobile) return

    if (visible) {
      if (
        !state.autoSearchSuppressed &&
        !state.mobileSearchOpen &&
        !state.dockOpen &&
        !state.dockToSearchPending && // ✅ evita flash durante coreografía
        state.dockSettled
      ) {
        actions.setMobileSearchPeek(true)
      }
    } else {
      actions.setMobileSearchPeek(false)
    }
    
  }, [
    isMobile,
    visible,
    state.autoSearchSuppressed,
    state.mobileSearchOpen,
    state.dockOpen,
    state.dockToSearchPending,
    state.dockSettled,
    actions,
  ])

  const dockRef = useRef<HTMLDivElement>(null)

  const handleDockTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
  if (e.currentTarget !== e.target) return

  // Tailwind v4 translate-* => propiedad "translate"
  if (e.propertyName !== "translate" && e.propertyName !== "transform" && e.propertyName !== "-webkit-transform")
    return

  // ✅ solo al cerrar
  if (state.dockOpen) return

  actions.notifyDockSettled()
}

  function usePrevious<T>(value: T): T | undefined {
  const [prev, setPrev] = useState<T | undefined>(undefined)

  useEffect(() => {
    setPrev(value)
  }, [value])

  return prev
}

const advancedOpen = state.advancedSearchOpen

const prevAdvancedOpen = usePrevious(advancedOpen)
const advancedJustToggled = prevAdvancedOpen !== undefined && prevAdvancedOpen !== advancedOpen

  
  
  const advancedLiftPx =
    state.advancedSearchHeight > 0
      ? Math.max(0, Math.round(state.advancedSearchHeight + 36 - 100))
      : 170

  const dockY = !advancedOpen && open ? "translate-y-[20%]" : "translate-y-0"

  const transition_duration = 200
  const stepMs = transition_duration
  const openSteps = [4, 3, 2, 1]  // bottom->top al abrir (4 items)
  const closeSteps = [0, 1, 2, 3] // top->bottom al cerrar (4 items)
  const motion = (i: number) =>
    dockMotionStyle({
      index: i,
      open,
      stepMs,
      openSteps,
      closeSteps,
    })

  const motionY = () =>
    dockRootMotionStyle({
      open,
      stepMs,
      openDelaySteps: 0,
      closeDelaySteps: 4,
      durationMultiplier: 2.5,
      delayStepsOverride: !open && advancedJustToggled ? 0 : undefined,
    })

  const phase = () =>
    dockPhaseDelayStyle({
      open,
      stepMs: transition_duration,
      openSteps: 1,
      closeSteps: 0,
  })

  const isMobilePeek = isMobile && peek

  const dockBodyPeekStyle: CSSProperties = {
    transitionProperty: 'translate',
    transitionDuration: '250ms',
    transitionTimingFunction: 'cubic-bezier(0.2,0,0,1)',
    transitionDelay: isMobilePeek ? '200ms' : '0ms',
  }

  const searchButtonPeekStyle: CSSProperties = {
    transitionProperty: 'translate',
    transitionDuration: '200ms',
    transitionTimingFunction: 'cubic-bezier(0.2,0,0,1)',
    transitionDelay: isMobile && !peek ? '250ms' : '0ms',
  }
  
useEffect(() => {
    console.log('commit')
  }, [])

  return (
    <div
      id="dock"
      className={cn(
        'flex flex-col fixed bottom-25 inset-e-0 z-50',
        'transition-transform ease-out',
        dockY
      )}
      style={{
        ...motionY(),
        ...(!isMobile && advancedOpen ? { translate: `0 -${advancedLiftPx}px` } : {}),
      }}
      ref={dockRef}
      onTransitionEnd={handleDockTransitionEnd}
    >
      <div
        suppressHydrationWarning
        className={cn(
          'flex flex-col text-(--brand-cta)/80 dark:text-white/80',
          isMobilePeek ? 'translate-y-15' : 'translate-y-0'
        )}
        style={dockBodyPeekStyle}
      >
        {/* SUBMENU */}
        <div className={cn('grid', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
          <div
            className="flex flex-col items-center gap-y-2"
            style={phase()}
          >
            <button
              type="button"
              onClick={() => {
                actions.closeDock()
                openAuthDrawer()
              }}
              className={cn('trigger', open ? 'translate-x-0' : 'translate-x-full cerrando')}
              style={motion(0)}
              aria-label="Mi cuenta / Iniciar sesión"
              data-is-leaving={!open ? 'true' : 'false'}
            >
              <FontAwesomeIcon icon={faUser} />
            </button>

            <ThemeSwitch
              className={cn(open ? 'translate-x-0' : 'translate-x-full')}
              style={motion(1)}
              aria-label="Dark Mode Switch"
            />

            <button
              className={cn('text-[1.15rem]', open ? 'translate-x-0 abrio' : 'translate-x-full cerro')}
              style={motion(2)}
              aria-label="Contact"
            >
              <FontAwesomeIcon icon={faEnvelope} />
            </button>

            <button
              className={cn(open ? 'translate-x-0' : 'translate-x-full')}
              style={motion(3)}
              aria-label="Whatsapp"
            >
              <FontAwesomeIcon icon={faWhatsapp} />
            </button>
          </div>
        </div>

        {/* SCROLL TO TOP (always visible) */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
        >
          <FontAwesomeIcon icon={faAngleUp} />
        </button>

        {/* TOGGLE */}
        <button onClick={() => actions.toggleDock()} aria-label="Toggle Dock">
          <FontAwesomeIcon icon={faEllipsisV} className={cn(!open && 'heartbeat')} />
        </button>
      </div>

      {/* SEARCH BUTTON (mobile + desktop) */}
      <button
        className={cn('text-[1rem] flex ',
            peek ? 'translate-x-full pointer-events-none' : 'translate-x-0 pointer-events-auto',
        )}
        style={searchButtonPeekStyle}
        onClick={() => actions.openSearchFromDock()}
        aria-label="Open Search"
      >
        <FontAwesomeIcon icon={!isMobile ? faSliders : faSearch} />
      </button>
    </div>
  )
}