'use client'
import {montserrat, sixCaps} from '@/styles/fonts/fonts'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import iso from '@/assets/logo/iso-tc.svg'
import sparkle from '@/assets/img/sparkle.svg'
interface Props {
  className?: string
}

export default function Logo({ className }: Props) {

  return (
      <Link className={cn(sixCaps.className, className, "brand relative flex items-center text-[2rem] tracking-[0.4rem] font-thin whitespace-nowrap txt-render")} href="/">
        <span>TopClass</span>
        <Image src={iso} alt="TopClass-Trans Logo" className="iso block w-14 me-0.75 -ms-0.75" />
        <span>Trans</span>
        <sup className={cn(montserrat.className,"text-[10px] font-semibold align-super -top-2 inset-e-1.25 mb-3")}>©</sup>
        <Image src={sparkle} alt="Brillo Logo" className="sparkle w-4 blur-[0.5px] absolute top-2 inset-e-6.5" />
      </Link>
  )
}