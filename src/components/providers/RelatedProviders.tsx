/*
  WISHLIST — Related Providers

  □ Avoid showing providers already seen in session
  □ Session-based memory diversification
  □ Weighted shuffle when ranking exists
  □ Ranking-aware selection before shuffle
  □ Context-aware recommendations (category/location blend)

*/

import ProviderCard from '@/components/providers/ProviderCard'
import { providers as defaultProviders } from '@/data/providers'
import type { Provider } from '@/interfaces/provider'

interface Props {
  items?: Provider[]
}

export default function RelatedProviders({ items }: Props) {
  const featured = items
    ? items.slice(0, 6)
    : defaultProviders.filter(p => p.featured).slice(0, 6)

  if (featured.length === 0) return null

  return (
    <div className="mx-auto max-w-7xl px-6 pb-8">
      
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl w-full md:w-full font-semibold text-center">
          Podría interesarte
        </h2>
        
      </div>

      <div className="-mx-6 md:mx-0 overflow-x-auto scrollbar-hide snap-x snap-mandatory md:overflow-visible">
        <div className="flex gap-6 px-6 md:grid md:grid-cols-6 md:gap-6 md:px-0">
          {featured.map(provider => (
            <div
              key={provider.id}
              className="min-w-[70%] snap-start md:min-w-0">
              <ProviderCard provider={provider} featured />
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
