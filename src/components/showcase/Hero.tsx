'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { sixCaps } from '@/styles/fonts/fonts'
import { useUI, useUIVisible, type IntersectRule } from '@/context/UIContext'
import type { HeroBannerSlide } from '@/interfaces/home'

const DEFAULT_SLIDES: HeroBannerSlide[] = [
  {
    id: 'default-1',
    source: 'admin',
    image: 'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220325/topclasstrans-1.webp',
    eyebrow: 'Sé una',
    title: 'Modelo TopClassClub',
    subtitle: 'Elegancia, pasión, diseño y tecnología',
    cta: 'Saber Más',
    ctaUrl: '#home-models',
  },
  {
    id: 'default-2',
    source: 'admin',
    image: 'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220323/topclasstrans.webp',
    eyebrow: 'Descubre',
    title: 'Experiencias Exclusivas',
    subtitle: 'Perfiles verificados, privacidad y estilo único',
    cta: 'Explorar',
    ctaUrl: '#home-models',
  },
  {
    id: 'default-3',
    source: 'admin',
    image: 'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220602/topclasstrans-30.webp',
    eyebrow: 'Destaca en',
    title: 'TopClass Trans',
    subtitle: 'Tu imagen, tu marca, al más alto nivel',
    cta: 'Publicar Perfil',
    ctaUrl: '#home-models',
  },
]

const STRIP_SAFE_TOP = 100

interface Props {
  intersect?: IntersectRule[]
}

export default function Hero({ intersect }: Props) {
  const [index, setIndex] = useState(0)
  const { state } = useUI()
  const { visible: heroActive } = useUIVisible(intersect)
  const { scrollY } = useScroll()
  const dotsRef = useRef<HTMLDivElement>(null)
  const eyebrowRef = useRef<HTMLParagraphElement>(null)
  const [fadeDistance, setFadeDistance] = useState(60)

  const slides =
    state.homeHeroSlides && state.homeHeroSlides.length > 0
      ? state.homeHeroSlides
      : DEFAULT_SLIDES

  const safeIndex = slides.length > 0 ? index % slides.length : 0

  useEffect(() => {
    if (index >= slides.length && slides.length > 0) {
      setIndex(0)
    }
  }, [index, slides.length])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const tops: number[] = []
      if (eyebrowRef.current) {
        tops.push(eyebrowRef.current.getBoundingClientRect().top + window.scrollY)
      }
      if (dotsRef.current) {
        tops.push(dotsRef.current.getBoundingClientRect().top + window.scrollY)
      }
      if (tops.length > 0) {
        const highestTop = Math.min(...tops)
        setFadeDistance(Math.max(24, Math.round(highestTop - STRIP_SAFE_TOP)))
      }
    })
    return () => window.cancelAnimationFrame(id)
  }, [state.viewport.height])

  const captionsOpacity = useTransform(scrollY, [0, fadeDistance], [1, 0])
  const captionsPointerEvents = useTransform(captionsOpacity, (o) =>
    o <= 0.05 ? 'none' : 'auto'
  )
  const currentSlide = slides[safeIndex]
  const bannerSlugClass = currentSlide.providerSlug
    ? `banner-${currentSlide.providerSlug}`
    : `banner-admin-${currentSlide.id}`

  useEffect(() => {
    if (!heroActive || slides.length < 2) return
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [safeIndex, heroActive, slides.length])

  const handleHashScroll = (ctaUrl: string) => {
    const targetId = ctaUrl.replace(/^#/, '')
    const el = document.getElementById(targetId)
    if (!el) return
    const headerHeight =
      document.querySelector<HTMLElement>('header')?.getBoundingClientRect().height ?? 0
    const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top - headerHeight)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const renderCta = (slide: HeroBannerSlide) => {
    if (!slide.cta) return null
    const url = (slide.ctaUrl || '').trim()

    if (url.startsWith('/')) {
      return (
        <Link href={url} className="cta cta-bg px-10 inline-block">
          {slide.cta}
        </Link>
      )
    }

    if (url.startsWith('http://') || url.startsWith('https://')) {
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="cta cta-bg px-10 inline-block"
        >
          {slide.cta}
        </a>
      )
    }

    return (
      <button
        type="button"
        onClick={() => {
          if (url.startsWith('#')) {
            handleHashScroll(url)
          }
        }}
        className="cta cta-bg px-10"
      >
        {slide.cta}
      </button>
    )
  }

  return (
    <>
      <section
        id="hero"
        data-hero
        className={cn('overflow-hidden sticky h-[40vh] top-0', bannerSlugClass, !heroActive && 'invisible')}
      >
        {/* Background slideshow */}
        <AnimatePresence initial={false}>
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: .75 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className={cn('absolute inset-0 z-0 mix-blend-multiply', bannerSlugClass)}
          >
            <Image
              src={currentSlide.image}
              alt={currentSlide.title}
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              quality={75}
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Scrolling strip */}
        <div className={cn(sixCaps.className, 'strip fixed')}>
          <div
            className="horizontal-scrolling-items block md:flex absolute content-around tags notranslatex"
            translate="no"
            style={{ animationPlayState: heroActive ? 'running' : 'paused' }}
          >
            <span>TopClass Club</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
            <span>TopClass Girls</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
            <span>TopClass Club</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
            <span>TopClass Girls</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
            <span>TopClass Club</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
            <span>TopClass Girls</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
            <span>TopClass Club</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
            <span>TopClass Girls</span><span>·</span>
            <span className="current_site">TopClass Trans</span><span>·</span>
          </div>
        </div>
      </section>

      <motion.section
        id="hero-captions"
        className={cn(
          'absolute z-60 top-0 left-0 w-full will-change-[opacity]',
          bannerSlugClass,
          !heroActive && 'invisible'
        )}
        style={{
          opacity: captionsOpacity,
          pointerEvents: captionsPointerEvents,
        }}
      >
        {/* Vertical pill dots */}
        {slides.length > 1 && (
          <div
            ref={dotsRef}
            className="absolute left-2 top-1/2 -translate-y-1/2 mt-4 z-10 flex flex-col items-center gap-1"
            role="tablist"
            aria-label="Slides del hero"
          >
            {slides.map((slide, i) => {
              const isActive = i === safeIndex
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Ver slide ${i + 1}: ${slide.title}`}
                  onClick={() => setIndex(i)}
                  className="p-1.5 flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={cn(
                      'block w-2 rounded-full transition-all duration-300 ease-out',
                      isActive
                        ? 'h-7 bg-(--brand-accent) shadow-sm'
                        : 'h-2 bg-white/45 hover:bg-white/75'
                    )}
                  />
                </button>
              )
            })}
          </div>
        )}

        <div className="grid gap-12 mx-auto max-w-7xl px-10 md:px-14 h-[40vh]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className={cn('flex flex-col row-span-1 h-full justify-center items-center', bannerSlugClass)}
            >
              {currentSlide.eyebrow && (
                <p
                  ref={eyebrowRef}
                  className="mt-10 text-center text-white font-light uppercase text-xs text-shadow-lg text-shadow-(--brand-bg-dark)/50 dark:text-shadow-sky-950/50 tracking-[.5rem]"
                >
                  {currentSlide.eyebrow}
                </p>
              )}

              <h1 className="my-2 text-center text-(--brand-accent) text-4xl font-medium tracking-normal text-shadow-lg text-shadow-(--brand-bg-dark)/50">
                {currentSlide.title}
              </h1>

              {currentSlide.subtitle && (
                <p className="text-center text-white font-light uppercase text-xs text-shadow-lg text-shadow-(--brand-bg-dark)/50 tracking-[.5rem]">
                  {currentSlide.subtitle}
                </p>
              )}

              {currentSlide.cta && (
                <div className="w-64 text-sm mt-5 text-center">
                  {renderCta(currentSlide)}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.section>
    </>
  )
}
