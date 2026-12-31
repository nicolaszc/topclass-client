'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import ProvidersSearch from '@/components/search/ProvidersSearch'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faShoppingBag, faXmark } from '@fortawesome/free-solid-svg-icons'
import { faXTwitter, faLinkedinIn, faInstagram } from '@fortawesome/free-brands-svg-icons'
import { useUI } from "@/context/UIContext"
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { useSiteConfig } from '@/context/SiteConfigContext'
import { cn } from '@/lib/utils'
import Logo from '@/components/ui/Logo'
import MainMenu from '@/components/layout/MainMenu'
import ProfileStickyBar from '@/components/profile/ProfileStickyBar'

interface HeaderProps {
  minimal?: boolean
}

export default function Header({ minimal = false }: HeaderProps) {
  const { state } = useUI()
  const { itemCount, openCart } = useCart()
  const { openAuthDrawer } = useAuth()
  const { failover } = useSiteConfig()
  const commerceDisabled = Boolean(failover?.commerceDisabled)
  const [open, setOpen] = useState(false)
  const isMobile = state.isMobile
  const isDesktopSearchResultsOpen = !isMobile && state.searchResultsOpen

  useEffect(() => {
    if (!isMobile || minimal) {
      const closeMenu = () => setOpen(false)
      closeMenu()
    }
  }, [isMobile, minimal])

  if (minimal) {
    return (
      <header
        data-header-sentinel
        className="bg-(--brand-bg-light) dark:bg-(--brand-bg-dark) sticky w-full top-0 isolate z-40"
      >
        <div className="mx-auto max-w-screen px-3 md:px-10 h-20 md:h-22.5 flex items-center justify-center bg-(--brand-bg-light) dark:bg-(--brand-bg-dark) relative z-20">
          <div aria-label="TopClassClub">
            <Logo className="scale-95" />
          </div>
        </div>
      </header>
    )
  }

  return (
    <>
        
      <header
        data-header-sentinel
        className={cn(
          'bg-(--brand-bg-light) dark:bg-(--brand-bg-dark) sticky w-full top-0 isolate after:top-full',
          isDesktopSearchResultsOpen ? 'z-70' : 'z-40'
        )}
      >
        <div className="mx-auto max-w-7xl px-3 md:px-0 h-20 md:h-22.5 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] bg-(--brand-bg-light) dark:bg-(--brand-bg-dark) relative z-20">
          
          <Link href="/" className="md:justify-self-start">
            <Logo className='scale-97.5'/>
          </Link>

          {!isMobile && (   
            <>          
              <ProvidersSearch className="md:justify-self-center" /> 
              <MainMenu className="md:justify-self-end" />   
            </>         
          )}                          
          {isMobile && (
            <div className="flex items-center gap-1 -me-3 md:hidden">
              {!commerceDisabled && itemCount > 0 && (
                <button
                  type="button"
                  onClick={openCart}
                  aria-label={`Abrir carrito (${itemCount})`}
                  className="relative flex h-11 w-11 items-center justify-center text-lg text-white cursor-pointer"
                >
                  <FontAwesomeIcon icon={faShoppingBag} />
                  <span className="absolute top-1.5 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-(--brand-cta) px-1 text-[10px] font-semibold leading-none text-white tabular-nums">
                    {itemCount}
                  </span>
                </button>
              )}

              <button
                onClick={() => setOpen(!open)}
                className="mobile-menu-btn text-xl w-13 h-13 flex items-center justify-center"
                aria-label="Toggle menu"
              >
                <FontAwesomeIcon icon={open ? faXmark : faBars} />
              </button>
            </div>
          )}
        </div>

        <ProfileStickyBar data={state.profileStickyBar} isMobile={isMobile} />
       
      </header>

      {/* Mobile menu */}
      {isMobile && (
        <div id="mobile-menu"
          className={`
            fixed z-70 top-0 left-0 w-full h-screen text-center
            gradient overscroll-none overflow-hidden pointer-events-none
            transition-all duration-300 ease-out
            ${open ? 'translate-y-0' : '-translate-y-full'}
          `}
          data-mobile-menu
        >
          <nav className="flex flex-col gap-4 px-6 pb-6 justify-between items-center pointer-events-auto h-full">
            
            

            <div className="flex flex-col items-center w-full">
              <button
                onClick={() => setOpen(!open)}
                className="mobile-menu-btn md:hidden -me-6 mb-12 text-xl w-13 h-13 flex items-center justify-center self-end"
                aria-label="Toggle menu"
              >
                <FontAwesomeIcon icon={open ? faXmark : faBars} />
              </button>

              <MainMenu className="mb-12" hideCart />

              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  openAuthDrawer({ mode: 'login' })
                }}
                className="w-full md:w-auto cta cta-bg mt-4 cursor-pointer"
              >
                Login / Publicar servicio
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  openAuthDrawer({ mode: 'register' })
                }}
                className="w-full md:w-auto cta bg-(--brand-glass-bg) hover:bg-(--brand-glass-hover-bg) active:bg-(--brand-glass-active-bg) glass-blur mt-4 cursor-pointer"
              >
                Registrarse
              </button>
            </div>

            <Link href="/">
              <Logo className='scale-95 mt-12'/>
            </Link>
            
            <div className="mx-auto max-w-7xl px-6 pt-10 pb-2 mt-4 mb-12 text-sm flex flex-col justify-between items-center dark:opacity-75">
              
              <div className='rrss mt-4 mb-8 text-center'>
                <p className='mb-1'>Siguenos en:</p>
                <Link href="#" className='w-8 h-8 text-2xl mx-3' aria-label="LinkedIn de TopClassClub">
                  <FontAwesomeIcon icon={faLinkedinIn} />
                </Link>
                <Link href="#" className='w-8 h-8 text-2xl mx-3' aria-label="X de TopClassClub">
                  <FontAwesomeIcon icon={faXTwitter} />
                </Link>
                <Link href="#" className='w-8 h-8 text-2xl mx-3' aria-label="Instagram de TopClassClub">
                  <FontAwesomeIcon icon={faInstagram} />
                </Link>
              </div>      
              <small>© {new Date().getFullYear()} 2026 TopClassClub - trans.topclassclub.com</small>
            </div>

          </nav>
        </div>
      )}  
   </> 
  )
}
