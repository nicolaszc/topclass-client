'use client'

import { useId } from 'react'

interface Props {
  className?: string
}

export default function FooterSticker({ className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const filter0Id = `${uid}_filter0`
  const filter1Id = `${uid}_filter1`
  const radial0Id = `${uid}_radial0`
  const linear1Id = `${uid}_linear1`
  const linear2Id = `${uid}_linear2`

  return (
    <svg
      width="176"
      height="176"
      viewBox="0 0 176 176"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="New release sticker"
      className={className}
    >
      <g opacity="0.2" filter={`url(#${filter0Id})`}>
        <path
          d="M85.938 8.00773C42.71 9.10293 8 44.5157 8 88.0077C8 132.191 43.817 168.008 88 168.008C132.183 168.008 168 132.191 168 88.0077L88 8.00773C87.3096 8.00773 86.6242 7.99033 85.938 8.00773Z"
          fill="black"
        />
      </g>
      <path
        d="M85.938 8.00773C42.71 9.10293 8 44.5157 8 88.0077C8 132.191 43.817 168.008 88 168.008C132.183 168.008 168 132.191 168 88.0077L88 8.00773C87.3096 8.00773 86.6242 7.99033 85.938 8.00773Z"
        fill={`url(#${radial0Id})`}
      />
      <path
        d="M51.1321 112.52L41.7363 92.1858L44.8446 90.7496L64.8317 100.514L63.2922 101.226L56.0574 85.5685L59.8047 83.837L69.2005 104.171L66.0923 105.607L46.1051 95.8425L47.6447 95.1311L54.8794 110.788L51.1321 112.52ZM81.6858 98.6489C79.9623 99.4453 78.2951 99.8043 76.6844 99.7261C75.0841 99.6195 73.6483 99.1314 72.377 98.2618C71.125 97.3833 70.1456 96.179 69.4386 94.6491C68.7228 93.0998 68.4308 91.578 68.5628 90.0834C68.7051 88.5606 69.2201 87.1829 70.1076 85.9503C71.0144 84.7087 72.2425 83.73 73.7918 83.0142C75.3023 82.3162 76.8004 82.0235 78.2859 82.1361C79.7715 82.2487 81.1306 82.7487 82.3632 83.6362C83.5958 84.5237 84.5879 85.7808 85.3396 87.4076C85.4112 87.5625 85.482 87.7413 85.5521 87.9439C85.6416 88.1375 85.7169 88.326 85.7781 88.5092L72.8514 94.4822L71.7373 92.0712L82.7468 86.9841L81.6724 88.397C81.2802 87.4972 80.7338 86.7979 80.0333 86.2991C79.3327 85.8003 78.5541 85.5138 77.6973 85.4397C76.8599 85.3566 76.0055 85.5164 75.134 85.9191C74.2432 86.3307 73.5484 86.8867 73.0495 87.5873C72.57 88.2788 72.2977 89.0627 72.2325 89.9388C72.1778 90.7866 72.3652 91.6753 72.7947 92.6049L73.0631 93.1859C73.4927 94.1154 74.086 94.84 74.8431 95.3597C75.6003 95.8794 76.4556 96.1539 77.4092 96.1833C78.3628 96.2127 79.3432 95.9947 80.3502 95.5294C81.2216 95.1267 81.9433 94.6288 82.5152 94.0355C83.0871 93.4422 83.51 92.7298 83.7838 91.8983L86.7636 93.2358C86.4422 94.3713 85.8519 95.4078 84.9926 96.3454C84.1437 97.2547 83.0414 98.0225 81.6858 98.6489ZM95.5151 92.012L82.6539 79.1308L86.0817 77.5469L97.2839 88.9739L95.6572 89.7256L94.4477 73.6812L97.4979 72.2719L108.787 83.6586L107.19 84.3969L105.893 68.3927L109.117 66.9028L110.562 85.0592L107.077 86.6699L96.9477 76.6504L98.0226 76.1538L99.001 90.4013L95.5151 92.012ZM115.9 74.4146L108.921 61.1419L113.22 59.1554L118.776 73.0858L115.9 74.4146ZM120.56 80.6862C119.883 80.9994 119.218 81.0362 118.567 80.7966C117.916 80.5569 117.447 80.1273 117.161 79.5076C116.874 78.8879 116.855 78.2621 117.104 77.6302C117.343 76.979 117.802 76.4968 118.48 76.1836C119.158 75.8704 119.813 75.8381 120.444 76.0866C121.067 76.3158 121.522 76.7403 121.808 77.36C122.095 77.9797 122.128 78.6107 121.908 79.253C121.687 79.8952 121.238 80.373 120.56 80.6862Z"
        fill="white"
      />
      <g opacity="0.2" filter={`url(#${filter1Id})`}>
        <path
          d="M85.9375 8.00773C84.9559 8.03263 83.9725 8.07273 83 8.13273V13.0077C83 57.1907 118.817 93.0077 163 93.0077H167.844C167.946 91.3551 168 89.686 168 88.0077L88.0001 8.00773C87.3097 8.00773 86.6237 7.99033 85.9375 8.00773Z"
          fill="black"
        />
      </g>
      <path
        d="M167.998 88L87.998 8C87.998 52.183 123.815 88 167.998 88Z"
        fill={`url(#${linear1Id})`}
      />
      <path
        d="M87.998 7.98828C87.998 52.1713 123.815 87.9883 167.998 87.9883L166.186 86.1758C125.055 84.2352 92.0655 51.2428 90.1235 10.1138L87.998 7.98828Z"
        fill={`url(#${linear2Id})`}
      />
      <defs>
        <filter
          id={filter0Id}
          x="-0.000193596"
          y="-0.000193596"
          width="176"
          height="176.008"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="4.0001" result="effect1_foregroundBlur" />
        </filter>
        <filter
          id={filter1Id}
          x="78.7498"
          y="3.74981"
          width="93.5004"
          height="93.5082"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="2.1251" result="effect1_foregroundBlur" />
        </filter>
        <radialGradient
          id={radial0Id}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(67.8083 55.1734) rotate(-1.22994) scale(104.256 101.231)"
        >
          <stop stopColor="var(--brand-sticker-from)" />
          <stop offset="1" stopColor="var(--brand-sticker-to)" />
        </radialGradient>
        <linearGradient
          id={linear1Id}
          x1="115.998"
          y1="70"
          x2="132.998"
          y2="53"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#8C8C8C" />
          <stop offset="0.71" stopColor="#E6E6E6" />
          <stop offset="1" stopColor="#8C8C8C" />
        </linearGradient>
        <linearGradient
          id={linear2Id}
          x1="106.958"
          y1="60.0783"
          x2="124.248"
          y2="43.6183"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="white" />
          <stop offset="1" stopColor="#464646" />
        </linearGradient>
      </defs>
    </svg>
  )
}
