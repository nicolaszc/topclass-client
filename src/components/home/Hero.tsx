'use client'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import {sixCaps} from '@/styles/fonts/fonts'

const backgrounds = [
  'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220325/topclasstrans-1.webp',
  'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220323/topclasstrans.webp',
  'https://cdn.topclassclub.com/trans/public/topclasstrans/2026/12/10220602/topclasstrans-30.webp',
]

export default function Hero() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % backgrounds.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [])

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
              src={backgrounds[index]}
              alt="Hero background"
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

      <section id="hero-captions" className="fixed z-60 top-0 w-full">
        <div className='grid gap-12 mx-auto max-w-7xl px-6 h-[40vh]'>

          <div className="flex flex-col row-span-1 h-full justify-center items-center">
            
            <p className="mt-10 text-center text-white font-light uppercase text-xs text-shadow-lg text-shadow-amber-950/50 dark:text-shadow-sky-950/50 tracking-[.5rem]">
              Sé una
            </p>

            <h1 className="my-2 text-center text-[#6ecdff] text-4xl font-medium tracking-normal text-shadow-lg text-shadow-amber-950/50 dark:text-shadow-(--primary-dar)/50 ]">
              TopClassClub Hostess
            </h1>

            <p className="text-center text-white font-light uppercase text-xs text-shadow-lg text-shadow-amber-950/50 dark:text-shadow-sky-950/50 tracking-[.5rem]">
              Clase, pasión y tecnología
            </p>

            <div className="w-64 text-sm mt-5 text-center">          
              <button className="cta cta-bg px-10">
                Saber Más
              </button>
            </div>

          </div>

        </div>
      </section>
    </>
  )
}
