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
import Logo from '@/components/ui/Logo'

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
          'bg-(--primary-l) dark:bg-(--bg-d) sticky w-full top-0 isolate after:top-20 md:after:top-22.5',
          isDesktopSearchResultsOpen ? 'z-70' : 'z-40'
        )}
      >
        <div className="mx-auto max-w-screen px-3 md:px-10 h-20 md:h-22.5 flex items-center justify-between bg-(--primary-l) dark:bg-(--bg-d) relative z-2">
          
          <Logo className='scale-95'/>

          {!isMobile && (              
              <ProvidersSearch/>           
          )}        

          <div className="hidden md:flex me-3 me-md-0 ms-md-3 gender-toggler flex-row-reverse">                          
            <a href="#" className="bg-[#eb0063] rounded-r-md text-white flex justify-center items-center text-base h-9 w-12 trans" aria-label="Acompañantes transgenero"><FontAwesomeIcon icon={faTransgender} /></a>
            <a href="https://girls.topclassclub.com" className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-l-md text-white flex justify-center items-center text-base h-9 w-12 backdrop-blur-sm venus" aria-label="Acompañantes mujeres"><FontAwesomeIcon icon={faVenus} /></a> 
            <button className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-md text-white flex justify-center items-center text-base h-9 w-12 me-4 cursor-pointer backdrop-blur-sm"><FontAwesomeIcon icon={faShoppingBag} /></button> 
            <button className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-md text-white flex justify-center items-center text-base h-9 w-12 me-2 cursor-pointer backdrop-blur-sm"><FontAwesomeIcon icon={faUser} /></button> 
            {/* <a href="#" className="bg-white/12.5 hover:bg-white/25 px-4 rounded-md me-4 text-white flex justify-center items-center text-xs h-9" >Publicar</a>   */}               
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="mobile-menu-btn md:hidden -me-3 text-xl w-13 h-13 flex items-center justify-center"
            aria-label="Toggle menu"
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
        </div>

        
      </header>

      {/* Mobile menu */}
        <div
          className={`
            fixed z-70 top-0 left-0 w-full h-screen text-center
            gradient overscroll-none overflow-hidden pointer-events-none
            transition-all duration-300 ease-out
            ${open ? 'translate-y-0' : '-translate-y-full'}
          `}
          data-mobile-menu
        >
          <nav className="flex flex-col gap-4 px-6 py-6 justify-between items-center pointer-events-auto h-full">
          
          <div className="flex flex-col items-center w-full">
          <button
            onClick={() => setOpen(!open)}
            className="mobile-menu-btn md:hidden -me-3 text-xl w-13 h-13 flex items-center justify-center self-end"
            aria-label="Toggle menu"
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
            <a
              href="#"
              className="w-full md:w-auto cta cta-bg mt-4"
            >
              Login / Publicar servicio
            </a>

          <a
              href="#"
              className="w-full md:w-auto cta bg-(--blur-light-bg)/15 backdrop-blur-sm mt-4"
            >
              Registrarse
            </a>
            </div>

            <Logo className='scale-95 mt-12'/>
            
            <div className="mx-auto max-w-7xl px-6 pt-10 pb-2 mt-4 text-sm flex flex-col justify-between items-center dark:opacity-75">
              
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
              <small>© {new Date().getFullYear()} 2026 TopClassClub - trans.topclassclub.com</small>
            </div>

          </nav>
        </div>
      
      
   </> 
  )
}
