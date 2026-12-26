'use client'
import {montserrat, sixCaps} from '@/styles/fonts/fonts'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faVenus, faTransgender, faUser, faShoppingBag } from '@fortawesome/free-solid-svg-icons'
interface Props {
  className?: string
}

export default function MainMenu({ className }: Props) {

  return (
      <div id ="main-menu" className={cn(className,"flex me-3 me-md-0 ms-md-3 gender-toggler flex-row-reverse")}>                          
        <Link href="#" className="bg-[#eb0063] rounded-r-md text-white flex justify-center items-center text-base h-9 w-12 trans" aria-label="Acompañantes transgenero"><FontAwesomeIcon icon={faTransgender} /></Link>
        <Link href="https://girls.topclassclub.com" className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-l-md text-white flex justify-center items-center text-base h-9 w-12 backdrop-blur-sm venus" aria-label="Acompañantes mujeres"><FontAwesomeIcon icon={faVenus} /></Link> 
        <button className="bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-md text-white flex justify-center items-center text-base h-9 w-12 me-4 cursor-pointer backdrop-blur-sm"><FontAwesomeIcon icon={faShoppingBag} /></button> 
        <button className="hidden md:flex bg-(--blur-light-bg)/20 hover:bg-white/25 rounded-md text-white justify-center items-center text-base h-9 w-12 me-2 cursor-pointer backdrop-blur-sm"><FontAwesomeIcon icon={faUser} /></button>              
      </div>
      
  )
}