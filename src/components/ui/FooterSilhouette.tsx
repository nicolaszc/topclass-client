'use client'

import { useUI } from '@/context/UIContext'
import {
  SILHOUETTE_DESKTOP_PATHS,
  SILHOUETTE_MOBILE_PATHS,
} from '@/components/ui/footerSilhouettePaths'

export default function FooterSilhouette() {
  const { state } = useUI()

  if (state.isMobile) {
    return (
      <svg
        viewBox="0 0 1912 1113"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-auto w-[80%] absolute bottom-8 mx-[10%] pointer-events-none"
      >
        {SILHOUETTE_MOBILE_PATHS.map((d, idx) => (
          <path
            key={idx}
            fillRule="evenodd"
            clipRule="evenodd"
            d={d}
            fill="var(--brand-silhouette)"
            fillOpacity={1}
          />
        ))}
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 240 630"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-140 w-auto absolute bottom-5 right-0 pointer-events-none"
    >
      {SILHOUETTE_DESKTOP_PATHS.map((d, idx) => (
        <path
          key={idx}
          fillRule="evenodd"
          clipRule="evenodd"
          d={d}
          fill="var(--brand-silhouette)"
          fillOpacity={1}
        />
      ))}
    </svg>
  )
}
