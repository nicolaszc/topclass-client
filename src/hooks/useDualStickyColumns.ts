'use client'

import { useCallback, useEffect, useRef, type RefObject } from 'react'

interface Options {
  leftRef: RefObject<HTMLElement | null>
  rightRef: RefObject<HTMLElement | null>
  bottomOffset?: number
  gapBelowHeader?: number
}

const DESKTOP_BREAKPOINT = 768

/**
 * Bidirectional sticky column positioning ported from legacy `profile.js`.
 * On desktop, each column smoothly waits at the bottom of the viewport while
 * scrolling down and resets to `topOffset` while scrolling up, avoiding empty
 * vertical gaps when one column is taller than the other (e.g. tab/filter change).
 */
export function useDualStickyColumns({
  leftRef,
  rightRef,
  bottomOffset = 32,
  gapBelowHeader = 48,
}: Options) {
  const lastScrollYRef = useRef<number>(0)

  const recalculate = useCallback(() => {
    const leftEl = leftRef.current
    const rightEl = rightRef.current
    if (!leftEl && !rightEl) return

    if (typeof window === 'undefined' || window.innerWidth < DESKTOP_BREAKPOINT) {
      if (leftEl) leftEl.style.top = ''
      if (rightEl) rightEl.style.top = ''
      return
    }

    const headerEl = document.querySelector<HTMLElement>('header')
    const headerHeight = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 90
    const topOffset = headerHeight + gapBelowHeader
    const viewportH = window.innerHeight
    const availableH = viewportH - (topOffset + bottomOffset)

    const currentScrollY = window.scrollY
    const scrollingUp = currentScrollY < lastScrollYRef.current
    lastScrollYRef.current = currentScrollY

    const applyStickyTop = (el: HTMLElement | null) => {
      if (!el) return
      const colH = Math.round(el.getBoundingClientRect().height)
      if (colH <= availableH) {
        el.style.top = `${topOffset}px`
      } else if (scrollingUp) {
        el.style.top = `${topOffset}px`
      } else {
        el.style.top = `${viewportH - colH - bottomOffset}px`
      }
    }

    applyStickyTop(leftEl)
    applyStickyTop(rightEl)
  }, [leftRef, rightRef, bottomOffset, gapBelowHeader])

  useEffect(() => {
    lastScrollYRef.current = window.scrollY
    recalculate()

    const handleScroll = () => recalculate()
    const handleResize = () => recalculate()

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize)

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        recalculate()
      })
      if (leftRef.current) resizeObserver.observe(leftRef.current)
      if (rightRef.current) resizeObserver.observe(rightRef.current)
      const headerEl = document.querySelector<HTMLElement>('header')
      if (headerEl) resizeObserver.observe(headerEl)
    }

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      resizeObserver?.disconnect()
    }
  }, [leftRef, rightRef, recalculate])

  return { recalculate }
}
