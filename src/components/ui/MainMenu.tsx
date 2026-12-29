'use client'

import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faVenus, faTransgender, faShoppingBag } from '@fortawesome/free-solid-svg-icons'
import { useUI } from '@/context/UIContext'
import { cn } from '@/lib/utils'

interface Props {
  className?: string
}

export default function MainMenu({ className }: Props) {
  const { state } = useUI()

  return (
    <div id="main-menu" className={cn(className, 'flex me-3 me-md-0 ms-md-3 gender-toggler flex-row-reverse')}>
      <Link
        href="#"
        className="bg-[#eb0063] rounded-r-md text-white flex justify-center items-center text-base h-9 w-12 trans"
        aria-label="Acompañantes transgenero"
      >
        <FontAwesomeIcon icon={faTransgender} />
      </Link>
      <Link
        href="https://girls.topclassclub.com"
        className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-l-md text-white flex justify-center items-center text-base h-9 w-12 backdrop-blur-sm venus"
        aria-label="Acompañantes mujeres"
      >
        <FontAwesomeIcon icon={faVenus} />
      </Link>
      {state.cartCount > 0 && (
        <button
          type="button"
          aria-label={`Carrito (${state.cartCount})`}
          className="relative bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-md text-white flex justify-center items-center text-base h-9 w-12 me-4 cursor-pointer backdrop-blur-sm"
        >
          <FontAwesomeIcon icon={faShoppingBag} />
          <span className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#eb0063] px-1 text-[10px] font-semibold leading-none text-white tabular-nums">
            {state.cartCount}
          </span>
        </button>
      )}
    </div>
  )
}