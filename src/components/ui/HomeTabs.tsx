'use client'
import { useUI } from "@/context/UIContext"
import { cn } from '@/lib/utils'
export default function HomeTabs() {
const { state } = useUI()
const advancedOpen = state.advancedSearchOpen
const tabY = advancedOpen
  ? "translate-y-[-415%]"
  : "translate-y-0"
  return (
      <div className={cn('fixed top-[73.5%] md:top-[60%] left-0 z-50 rotate-90 origin-bottom-left', 
        'transition-transform ease-out',
        tabY)}>
        <button className="hidden md:inline-block px-4 h-9 bg-(--blur-light-bg)/15 hover:bg-white/25 text-white text-xs font-extralight rounded-t-md cursor-pointer backdrop-blur-sm">
            Servicios
        </button>
        <button className="px-4 h-9 bg-(--blur-light-bg)/15 hover:bg-white/25 text-white text-xs font-extralight rounded-t-md ms-2 cursor-pointer backdrop-blur-sm">
            Contenido
        </button>
      </div>
  )
}