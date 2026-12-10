"use client"

import { useUI } from "@/context/UIContext"
import BubblesAnimation from "@/components/ui/BubblesAnimation"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import Dock from "@/components/ui/Dock"
import MobileSearch from "@/components/ui/MobileSearch"
import AdvancedSearch from "@/components/ui/AdvancedSearch"
import Hero from '@/components/home/Hero'

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const { state } = useUI()
 
  return (
    <>
      <Hero />
      <Header />
      <main className="flex-1 pb-16 relative">
      <div className="backdrop-blur-sm relative z-1">
        {children}
        <Footer />
      </div>
      <BubblesAnimation />


      </main>
      <div className="smoke-wrapper h-full w-full z-0">
          <video id="smoke" className="bkg-video" autoPlay loop >
            <source src="https://trans.topclassclub.com/wp-content/themes/topclass/assets/video/smoke.mp4" type="video/mp4" />
          </video>
      </div>
      <Dock
        intersect={[
          { target: "[data-grid-sentinel]", when: "in", threshold: 0.1, margin: 1 },
        ]}
      />

      {state.isMobile ? <MobileSearch /> : <AdvancedSearch />}

    </>
  )
}
