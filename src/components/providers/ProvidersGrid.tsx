'use client'

import { useState } from 'react'
import ProviderCard from '@/components/providers/ProviderCard'
import type { Provider } from '@/interfaces/provider'
import SectionTitle  from '@/components/ui/SectionTitle'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSquarePlus } from '@fortawesome/free-solid-svg-icons'
import Logo from '@/components/ui/Logo'
interface Props {
  providers: Provider[],
  title?: string
}

export default function ProvidersGrid({
  providers,
  title,
  }: Props) {   

const INITIAL = 9
const STEP = 10

const computeNextVisible = (current: number) => {
  
  const remaining = providers.length - current

  if (remaining <= STEP + 1) {
    return providers.length
  }

  return current + STEP
}

const getInitialVisible = () => {
  const remaining = providers.length - INITIAL

  if (remaining <= 1) {
    return providers.length
  }

  return INITIAL
}

const [visible, setVisible] = useState(getInitialVisible)


const shown = providers.slice(0, visible)
const remaining = providers.length - visible
const hasMore = remaining > 1

  return (
    <div className="mx-auto max-w-7xl px-3 md:px-6 pt-8 pb-16 flex flex-wrap">
      
      {title && (
     
      <SectionTitle className={''} title={
          <>
            {title}
            <span className="opacity-60 ml-1">
              ({providers.length})
            </span>
          </>
        } 
      /> 
       )} 
       
      <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-4 lg:grid-cols-5 basis-full">

        {/* PROVIDERS */}
        {shown.map(provider => (
          <ProviderCard key={provider.id} provider={provider} />
        ))}

        {/* LOAD MORE CARD */}
        {hasMore && (
          <button
            onClick={() => setVisible(v => computeNextVisible(v))}
            className="
              bg-linear-to-t gradient via-none
              theme-shadow
              theme-card
              flex flex-col 
              items-center justify-center
              min-h-48
              text-sm
              text-white
              shake-element
            "
          >
            <Logo className='scale-75 mb-8'/>

            <div className='flex text-white/80'> 
              <FontAwesomeIcon icon={faSquarePlus} className="text-xl me-1" />
              Ver más modelos
            </div>
          </button>
        )}

      </div>

    </div>
  )
}
