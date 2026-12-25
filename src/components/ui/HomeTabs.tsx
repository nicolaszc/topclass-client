'use client'
import { useUIVisible, useUI, type IntersectRule } from '@/context/UIContext'
import { cn } from '@/lib/utils'
interface Props {
  intersect?: IntersectRule[]
}
export default function HomeTabs({ intersect }: Props) {
const { state } = useUI()
const { visible, isMobile } = useUIVisible(intersect)
const peek = state.mobileSearchPeek
const advancedOpen = state.advancedSearchOpen
const tabY = advancedOpen
  ? "translate-y-[-530%]"
  : "translate-y-0"
  return (
      <div className={cn('fixed bottom-[25%] md:bottom-[30%] left-0 z-50 rotate-90 origin-bottom-left', 
        'transition-transform ease-out',
        isMobile ? 'translate-y-0' : tabY)}>
        <button className="hidden md:inline-block px-4 h-9 bg-(--blur-light-bg)/15 hover:bg-white/25 text-white text-xs font-extralight rounded-t-md cursor-pointer backdrop-blur-sm">
            Servicios
        </button>
        <button className="px-4 h-9 bg-(--blur-light-bg)/15 hover:bg-white/25 text-white text-xs font-extralight rounded-t-md ms-2 cursor-pointer backdrop-blur-sm">
            Contenido
        </button>
      </div>
  )
}