'use client'

import Link from 'next/link'
import { useState } from 'react'
import Image from 'next/image'
import logoLight from '@/assets/logo/logo-tct-light.svg'
import logoDark from '@/assets/logo/logo-tct-dark.svg'
import ProvidersSearch from '@/components/providers/ProvidersSearch'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faXmark, faVenus, faTransgender, faUser, faShoppingBag } from '@fortawesome/free-solid-svg-icons'
import { faXTwitter, faLinkedinIn, faInstagram } from '@fortawesome/free-brands-svg-icons'
import { useUI } from "@/context/UIContext"
import { cn } from '@/lib/utils'

export default function Header() {
  const { state } = useUI()
  const [open, setOpen] = useState(false)
  const isMobile = state.isMobile
  const isDesktopSearchResultsOpen = !isMobile && state.searchResultsOpen

  return (
    <>
        
      <header
        data-header-sentinel
        className={cn(
          'bg-(--primary-l) dark:bg-(--bg-d) sticky w-full top-0 isolate',
          isDesktopSearchResultsOpen ? 'z-70' : 'z-40'
        )}
      >
        <div className="mx-auto max-w-screen px-15 py-5 flex items-center justify-between bg-(--primary-l) dark:bg-(--bg-d) relative z-2">
          
          {/* Logo */}
          <div className="h-12.5">
            <Link href="/">
            <Image
              src={logoLight}
              alt="Logo TopClassTrans"
              height={48}
              className="h-12 dark:hidden"
              priority
            />
            <Image
              src={logoDark}
              alt="Logo Zervired"
              height={48}
              className="h-12 hidden dark:block"
              priority
            />
            </Link>
          </div>

          {!isMobile && ( 
              
              <ProvidersSearch/>
            
          )}
          

          <div className="flex me-3 me-md-0 ms-md-3 gender-toggler flex-row-reverse">                          
            <a href="#" className="bg-[#eb0063] rounded-r-md text-white flex justify-center items-center text-base h-9 w-12 trans" aria-label="Acompañantes transgenero"><FontAwesomeIcon icon={faTransgender} /></a>
            <a href="https://girls.topclassclub.com" className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-l-md text-white flex justify-center items-center text-base h-9 w-12 backdrop-blur-sm venus" aria-label="Acompañantes mujeres"><FontAwesomeIcon icon={faVenus} /></a> 
            <button className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-md text-white flex justify-center items-center text-base h-9 w-12 me-4 cursor-pointer backdrop-blur-sm"><FontAwesomeIcon icon={faShoppingBag} /></button> 
            <button className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-md text-white flex justify-center items-center text-base h-9 w-12 me-2 cursor-pointer backdrop-blur-sm"><FontAwesomeIcon icon={faUser} /></button> 
            {/* <a href="#" className="bg-white/12.5 hover:bg-white/25 px-4 rounded-md me-4 text-white flex justify-center items-center text-xs h-9" >Publicar</a>   */}               
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="mobile-menu-btn md:hidden text-xl w-13 h-13 flex items-center justify-center"
            aria-label="Toggle menu"
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
        </div>

        {/* Mobile menu */}
        <div
          className={`
            md:hidden
            absolute z-1 -top-full left-0 w-full h-[calc(100vh-100px)] pt-12.5 text-center
            gradient
            transition-all duration-300 ease-out
            ${open ? 'translate-y-50' : '-translate-y-full pointer-events-none'}
          `}
          data-mobile-menu
        >
          <nav className="flex flex-col gap-4 px-6 py-6 justify-center items-center">

            <a
              href="#"
              className="w-full md:w-auto cta cta-bg"
            >
              Login / Publicar servicio
            </a>

          <a
              href="#"
              className="w-full md:w-auto cta cta-ol bg-transparent"
            >
              Registrarse
            </a>

            <div className="mx-auto max-w-7xl px-6 pt-10 pb-2 mt-4 text-sm flex flex-col justify-between items-center dark:opacity-75">
              <p className='text-base'><span className="font-semibold">Zervired</span>, el marketplace de servicios reales, para personas reales.</p>
              <div className='rrss mt-4 mb-8 text-center'>
                <p className='mb-1'>Siguenos en:</p>
                <a className='w-8 h-8 text-2xl mx-3' aria-label="LinkedIn de Zervired">
                  <FontAwesomeIcon icon={faLinkedinIn} />
                </a>
                <a className='w-8 h-8 text-2xl mx-3' aria-label="Twitter de Zervired">
                  <FontAwesomeIcon icon={faXTwitter} />
                </a>
                <a className='w-8 h-8 text-2xl mx-3' aria-label="Instagram de Zervired">
                  <FontAwesomeIcon icon={faInstagram} />
                </a>
              </div>      
              <small>© {new Date().getFullYear()} Zervired</small>
            </div>

          </nav>
        </div>
      </header>
      
      
      
   </> 
  )
}
