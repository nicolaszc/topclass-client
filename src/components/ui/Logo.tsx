'use client'
import {montserrat, sixCaps} from '@/styles/fonts/fonts'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import iso from '@/assets/logo/iso-tc.svg'
import sparkle from '@/assets/img/sparkle.svg'
interface Props {
  className?: string,
  innerClass?: string
}

export default function Logo({ className, innerClass }: Props) {

  return (
      <div className={cn(sixCaps.className, className, "w-full h-auto brand relative flex items-center tracking-[0.4rem] font-thin whitespace-nowrap txt-render origin-center text-center")}>
        <span className="text-[2rem]">TopClass</span>
        <Image src={iso} alt="TopClass-Trans Logo" className="iso block w-14 me-0.75 -ms-0.75" />
        <span className="text-[2rem]">Trans</span>
        <sup className={cn(montserrat.className,"text-[10px] font-semibold align-super -top-2 inset-e-1.25 mb-3")}>©</sup>
        <Image src={sparkle} alt="Brillo Logo" width={16} className={cn(innerClass,"sparkle w-4 blur-[0.5px] absolute top-2 inset-e-6.75")} />
      </div>
  )
}