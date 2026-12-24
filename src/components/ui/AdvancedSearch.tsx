'use client'

//import { useState, useCallback } from 'react'
import { useRef } from "react"
import { cn } from '@/lib/utils'
import type { ProvidersSearchHandle } from '@/components/providers/ProvidersSearch'
import { useUI } from "@/context/UIContext"
import ProviderCategories from '@/components/providers/ProviderCategories'
import SectionTitle  from '@/components/ui/SectionTitle'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faXmark } from "@fortawesome/free-solid-svg-icons"

interface Props {
  className?: string
}
export default function AdvabcedSearch({ className}: Props) {
  const { state, actions } = useUI()
  const searchRef = useRef<ProvidersSearchHandle>(null)
 
  // Solo desktop
  if (state.isMobile) return null

  const open = state.advancedSearchOpen

    //if (!open) return null

  return (
   <>  

      <div
      id="advanced-search"
      className={cn(
        "fixed bottom-0 inset-x-0 max-w-full overflow-x-clip overflow-y-visible pb-[env(safe-area-inset-bottom)] z-60",
        "transition-all duration-500 ease-out",
        "", 
        open
        ? "translate-y-0 opacity-100 via-d"
        : "translate-y-full opacity-0 pointer-events-none",
        className,
      )}
    >
      <div className="relative bg-(--blur-light-bg)/15 backdrop-blur-sm mt-6.5 py-12 "> 
        
        <button
            onClick={(e) => {e.stopPropagation();actions.requestMobileSearch('close');searchRef.current?.clear()}}
            className={cn(
              "flex items-center justify-center absolute z-60 w-9 h-13 -top-6.5 end-0 cursor-pointer",
              //peek ? "opacity-100 delay-100 duration-400" : "opacity-0 delay-100 duration-400 pointer-events-none"         
            )}
            aria-label="Dismiss hint"
          >
            <div className="btn-close rounded-full w-6.5! h-6.5! overflow-hidden relative">
              <span className="backdrop-blur-sm absolute top-0 left-0 w-6.5! h-3.25! bg-(--blur-light-bg)/15"></span>
              <span className="flex items-center relative z-2 justify-center w-6.5! h-6.5!">
                <FontAwesomeIcon icon={faXmark} className="w-3.25! h-3.25!" />
              </span>
            </div>
        </button>
        <section className='advanced-search relative z-1 grid grid-cols-5 gap-x-20 mx-auto max-w-7xl px-6'>
          <div className="col-span-2 flex flex-col items-start justify-between">
            <SectionTitle title={'Categorías'} className="text-white mb-4!"/>
            <ProviderCategories /> 
          </div>

        </section>
      </div>         
    </div>
      
  </>
  )
}
