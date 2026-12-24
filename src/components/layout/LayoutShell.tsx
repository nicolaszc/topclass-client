"use client"

import { useUI, type IntersectRule } from "@/context/UIContext"
import BubblesAnimation from "@/components/ui/BubblesAnimation"
import SmokeAnimation from "@/components/ui/SmokeAnimation"
import HomeTabs from "@/components/ui/HomeTabs"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import Dock from "@/components/ui/Dock"
import MobileSearch from "@/components/ui/MobileSearch"
import AdvancedSearch from "@/components/ui/AdvancedSearch"
import Hero from '@/components/home/Hero'
import ProviderMapModal from '@/components/ui/ProviderMapModal'
import { usePathname } from "next/navigation";

const HERO_INTERSECT_RULES: IntersectRule[] = [
  { target: "[data-header-sentinel]", when: "out", threshold: 0.01, margin: "0px 0px -99% 0px" },
]

const DOCK_INTERSECT_RULES: IntersectRule[] = [
  { target: "[data-grid-sentinel]", when: "in", threshold: 0.2, margin: 1 },
]

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const { state } = useUI()
  const pathname = usePathname();
  return (
    <>
      {pathname == '/' &&  (
        <Hero intersect={HERO_INTERSECT_RULES} />
      )}

      <Header />

      <main className="flex-1 relative">
        <div className="backdrop-blur-sm relative z-1">
          {children}
          <Footer />
        </div>
        <BubblesAnimation />
      </main>

      <SmokeAnimation />
      
      <Dock intersect={DOCK_INTERSECT_RULES} />

      {pathname == '/' &&  (
        <HomeTabs />
      )}

      {state.isMobile ? <MobileSearch /> : <AdvancedSearch />}
      {pathname == '/' &&  (
        <ProviderMapModal />
      )}

    </>
  )
}
