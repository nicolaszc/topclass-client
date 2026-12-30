'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'
import { useSiteConfig } from '@/context/SiteConfigContext'
import isoLocal from '@/assets/logo/iso-tc.svg'
import sparkle from '@/assets/img/sparkle.svg'

interface Props {
  className?: string
  innerClass?: string
}

export default function Logo({ className, innerClass }: Props) {
  const { branding } = useSiteConfig()
  const logoAlt = `${branding.brandText}-${branding.subBrandText} Logo`

  return (
    <div
      className={cn(
        'font-display',
        className,
        'w-full h-auto brand relative flex items-center tracking-[0.4rem] font-thin whitespace-nowrap txt-render origin-center text-center'
      )}
    >
      <span className="text-[2rem]">{branding.brandText}</span>
      {branding.iso ? (
        <Image
          src={branding.iso}
          alt={logoAlt}
          width={56}
          height={56}
          unoptimized
          className="iso block w-14 h-auto me-0.75 -ms-0.75"
        />
      ) : (
        <Image
          src={isoLocal}
          alt={logoAlt}
          className="iso block w-14 me-0.75 -ms-0.75"
        />
      )}
      <span className="text-[2rem]">{branding.subBrandText}</span>
      {branding.copyright && (
        <sup className="font-sans text-[10px] font-semibold align-super -top-2 inset-e-1.25 mb-3">
          ©
        </sup>
      )}
      <Image
        src={sparkle}
        alt="Brillo Logo"
        width={16}
        className={cn(
          innerClass,
          'sparkle w-4 blur-[0.5px] absolute top-2 inset-e-6.75'
        )}
      />
    </div>
  )
}
