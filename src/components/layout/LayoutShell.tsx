"use client"

import { Suspense } from "react"
import dynamic from "next/dynamic"
import { useUI, type IntersectRule } from "@/context/UIContext"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { useSiteConfig } from "@/context/SiteConfigContext"
import BackgroundAnimationsLayer from "@/components/ui/animations/BackgroundAnimationsLayer"
import HomeTabs from "@/components/layout/HomeTabs"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import Dock from "@/components/layout/Dock"
import Hero from '@/components/showcase/Hero'
import AuthUrlTrigger from '@/components/auth/AuthUrlTrigger'
import { usePathname } from "next/navigation";

const MobileSearch = dynamic(() => import("@/components/search/MobileSearch"), { ssr: false })
const AdvancedSearch = dynamic(() => import("@/components/search/AdvancedSearch"), { ssr: false })
const ProviderMapModal = dynamic(() => import("@/components/ui/ProviderMapModal"), { ssr: false })
const FastCartDrawer = dynamic(() => import("@/components/cart/FastCartDrawer"), { ssr: false })
const AuthDrawer = dynamic(() => import("@/components/auth/AuthDrawer"), { ssr: false })

const HERO_INTERSECT_RULES: IntersectRule[] = [
  { target: "[data-header-sentinel]", when: "out", threshold: 0.01, margin: "0px 0px -99% 0px" },
]

const DOCK_INTERSECT_RULES: IntersectRule[] = [
  { target: "[data-grid-sentinel]", when: "in", threshold: 0.2, margin: 1 },
]

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const { state } = useUI()
  const { hasOpenedOnce, itemCount } = useCart()
  const { hasOpenedOnce: authOpenedOnce, drawerOpen: authDrawerOpen } = useAuth()
  const siteConfig = useSiteConfig()
  const failoverActive = Boolean(siteConfig.failover?.active)
  const commerceDisabled = Boolean(siteConfig.failover?.commerceDisabled)
  const pathname = usePathname()
  const isCheckoutTunnel =
    pathname === '/checkout' || pathname.startsWith('/checkout/')

  return (
    <>
      {pathname == '/' && (
        <Hero intersect={HERO_INTERSECT_RULES} />
      )}

      <Header minimal={isCheckoutTunnel} />

      <main className="flex-1 relative">
        <div className="glass-blur relative z-1">
          {children}
          <Footer minimal={isCheckoutTunnel} />
        </div>
        <BackgroundAnimationsLayer slot="main" />
      </main>

      <BackgroundAnimationsLayer slot="body" />

      {!isCheckoutTunnel && <Dock intersect={DOCK_INTERSECT_RULES} />}

      {pathname == '/' && (
        <HomeTabs />
      )}

      {!isCheckoutTunnel && (state.isMobile ? <MobileSearch /> : <AdvancedSearch />)}
      {state.mapModal && <ProviderMapModal />}
      {failoverActive && (
        <div
          role="status"
          className="fixed bottom-3 left-1/2 z-75 -translate-x-1/2 rounded-full border border-amber-300/40 bg-black/80 px-4 py-1.5 text-center text-[11px] font-medium text-amber-200 backdrop-blur-md shadow-lg whitespace-nowrap"
        >
          Modo respaldo activo · Compras online pausadas temporalmente
        </div>
      )}

      {!isCheckoutTunnel && !commerceDisabled && (hasOpenedOnce || itemCount > 0) && <FastCartDrawer />}
      {!isCheckoutTunnel && (authOpenedOnce || authDrawerOpen) && <AuthDrawer />}
      {!isCheckoutTunnel && (
        <Suspense fallback={null}>
          <AuthUrlTrigger />
        </Suspense>
      )}

    </>
  )
}
