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
        className="bg-(--brand-cta) rounded-r-md text-white flex justify-center items-center text-base h-9 w-12 trans"
        aria-label="Acompañantes transgenero"
      >
        <FontAwesomeIcon icon={faTransgender} />
      </Link>
      <Link
        href="https://girls.topclassclub.com"
        className="bg-(--brand-glass-bg) hover:bg-(--brand-glass-hover-bg) active:bg-(--brand-glass-active-bg) rounded-l-md text-white flex justify-center items-center text-base h-9 w-12 glass-blur venus"
        aria-label="Acompañantes mujeres"
      >
        <FontAwesomeIcon icon={faVenus} />
      </Link>
      {state.cartCount > 0 && (
        <button
          type="button"
          aria-label={`Carrito (${state.cartCount})`}
          className="relative bg-(--brand-glass-bg) hover:bg-(--brand-glass-hover-bg) active:bg-(--brand-glass-active-bg) rounded-md text-white flex justify-center items-center text-base h-9 w-12 me-4 cursor-pointer glass-blur"
        >
          <FontAwesomeIcon icon={faShoppingBag} />
          <span className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-(--brand-cta) px-1 text-[10px] font-semibold leading-none text-white tabular-nums">
            {state.cartCount}
          </span>
        </button>
      )}
    </div>
  )
}