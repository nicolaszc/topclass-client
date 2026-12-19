'use client'

import Link from 'next/link'
import { useState } from 'react'
import Image from 'next/image'
import logoLight from '@/assets/logo/logo-tct-light.svg'
import logoDark from '@/assets/logo/logo-tct-dark.svg'
import ProvidersSearch from '@/components/providers/ProvidersSearch'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faXmark, faVenus, faTransgender } from '@fortawesome/free-solid-svg-icons'
import { faXTwitter, faLinkedinIn, faInstagram } from '@fortawesome/free-brands-svg-icons'
import { useUI } from "@/context/UIContext"
import { cn } from '@/lib/utils'

export default function Header() {
  const { state } = useUI()
  const [open, setOpen] = useState(false)
  const isMobile = state.isMobile
  const mobileSearchOpen = state.mobileSearchOpen
  return (
    <>
        
        <header data-header-sentinel className="bg-(--primary-l) dark:bg-(--bg-d) sticky z-40 md:z-40 w-full top-0 isolate">
        <div className="mx-auto max-w-screen px-15 py-5 flex items-center justify-between bg-(--primary-l) dark:bg-(--bg-d) relative z-2">
          
          {/* Logo */}
          <div className="h-12.5 md:me-51.5">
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
          {/* Nav */}
          <nav className="hidden md:flex justify-end items-center gap-6 text-sm w-80">
            

            <a
              href="#"
              className="cta cta-bg"
            >
              Publicar servicio
            </a>          
          </nav>

          <div className="flex me-3 me-md-0 ms-md-3 gender-toggler flex-row-reverse">                          
              <a href="javascript: void(0)" className="btn btn-primary border-0  trans" aria-label="Acompañantes transgenero"><FontAwesomeIcon icon={faTransgender} /></a>
              <a href="https://girls.topclassclub.com" className="bg-[#eb0063] flex justify-center items-center font-xs h-9 w-12 venus" aria-label="Acompañantes mujeres"><FontAwesomeIcon icon={faVenus} /></a>                 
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
