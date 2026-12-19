'use client'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import {sixCaps} from '@/styles/fonts/fonts'
import { useUIVisible, useUI, type IntersectRule } from '@/context/UIContext'
const slides = [
  {
    image: 'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220325/topclasstrans-1.webp',
    eyebrow: 'Sé una',
    title: 'Modelo TopClassClub',
    subtitle: 'Elegancia, pasión, diseño y tecnología',
    cta: 'Saber Más',
  },
  {
    image: 'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220323/topclasstrans.webp',
    eyebrow: 'Descubre',
    title: 'Experiencias Exclusivas',
    subtitle: 'Perfiles verificados, privacidad y estilo único',
    cta: 'Explorar',
  },
  {
    image: 'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220602/topclasstrans-30.webp',
    eyebrow: 'Destaca en',
    title: 'TopClass Trans',
    subtitle: 'Tu imagen, tu marca, al más alto nivel',
    cta: 'Publicar Perfil',
  },
]

interface Props {
  intersect?: IntersectRule[]
}
export default function Hero({ intersect }: Props) {
  const [index, setIndex] = useState(0)
  //const { state, actions } = useUI()
  const { visible, isMobile } = useUIVisible(intersect)
  const currentSlide = slides[index]

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [index])

  return (
    <>
      <section id="hero" data-hero className="overflow-hidden sticky h-[40vh] top-0">
        {/* Background slideshow */}
        <AnimatePresence>
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: .75 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="absolute inset-0 z-0 mix-blend-multiply"
          >
            <Image
              src={currentSlide.image}
              alt={currentSlide.title}
              fill
              priority
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

          {/* <div className="absolute w-[100%] top-0 h-[50%] md:left-0 md:w-[50%] md:h-[100%] bg-amber-950/40 dark:bg-(--primary-dar)/70 z-1"></div> 
          <div className="absolute w-full top-0 h-full bg-(--primary-l)/50 dark:bg-(--primary-dar)/70 z-1"></div>*/}
          {/* Content */}
                  
          <div className={cn(sixCaps.className, "strip fixed")}>
            <div className="horizontal-scrolling-items block md:flex absolute content-around tags notranslatex" translate="no">
                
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

      <section
        id="hero-captions"
        className={cn(
          'fixed z-60 top-0 w-full transition-opacity duration-200 ease-out',
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
      >
        {/* Vertical pill dots */}
        <div
          className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 mt-4 z-10 flex flex-col items-center gap-1"
          role="tablist"
          aria-label="Slides del hero"
        >
          {slides.map((slide, i) => {
            const isActive = i === index
            return (
              <button
                key={slide.image}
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
                      ? 'h-7 bg-[#6ecdff] shadow-sm'
                      : 'h-2 bg-white/45 hover:bg-white/75'
                  )}
                />
              </button>
            )
          })}
        </div>

        <div className='grid gap-12 mx-auto max-w-7xl px-10 md:px-14 h-[40vh]'>
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="flex flex-col row-span-1 h-full justify-center items-center"
            >
              <p className="mt-10 text-center text-white font-light uppercase text-xs text-shadow-lg text-shadow-amber-950/50 dark:text-shadow-sky-950/50 tracking-[.5rem]">
                {currentSlide.eyebrow}
              </p>

              <h1 className="my-2 text-center text-[#6ecdff] text-4xl font-medium tracking-normal text-shadow-lg text-shadow-amber-950/50 dark:text-shadow-(--primary-dar)/50">
                {currentSlide.title}
              </h1>

              <p className="text-center text-white font-light uppercase text-xs text-shadow-lg text-shadow-amber-950/50 dark:text-shadow-sky-950/50 tracking-[.5rem]">
                {currentSlide.subtitle}
              </p>

              <div className="w-64 text-sm mt-5 text-center">
                <button className="cta cta-bg px-10">
                  {currentSlide.cta}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  )
}
