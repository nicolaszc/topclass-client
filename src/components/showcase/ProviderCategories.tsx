'use client'

import Link from 'next/link'
import SectionTitle from '@/components/ui/SectionTitle'
import { useSearch } from '@/context/SearchContext'
import { cn } from '@/lib/utils'

interface Props {
  context?: string
  mode?: 'filter' | 'link'
  navigateOnChange?: boolean
}

export default function ProviderCategories({
  context,
  mode = 'filter',
  navigateOnChange = true,
}: Props) {
  const { facets, filters, toggleCategory } = useSearch()

  return (
    <div
      className={cn(
        context === 'section' ? 'mx-auto max-w-7xl pt-8 pb-8 px-6' : 'w-full'
      )}
    >
      {context === 'section' && (
        <SectionTitle className="" title="Categorías de Servicio" />
      )}

      <div
        className={cn(
          mode === 'filter'
            ? 'grid grid-cols-3 gap-2 w-full'
            : 'flex flex-wrap gap-2.5 w-full'
        )}
      >
        {facets.categories.map((category) => {
          const isActive = filters.categories.includes(category.slug.toLowerCase())

          if (mode === 'link') {
            return (
              <Link
                key={category.slug}
                href={`/categorias/${category.slug}`}
                className="px-4 py-1.5 rounded-full text-xs flex items-center gap-1.5 cta-bg font-light"
              >
                <span>{category.label}</span>
                {category.count > 0 && (
                  <span className="opacity-70 text-[10px]">{category.count}</span>
                )}
              </Link>
            )
          }

          return (
            <button
              key={category.slug}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                toggleCategory(category.slug, { navigate: navigateOnChange })
              }
              className={cn(
                'w-full justify-center px-2.5 py-1.5 rounded-full text-xs flex items-center gap-1.5 transition cursor-pointer min-w-0',
                isActive
                  ? 'bg-(--brand-cta) text-white font-medium ring-2 ring-white shadow-md'
                  : 'bg-(--brand-cta)/75 hover:bg-(--brand-cta) text-white font-light'
              )}
            >
              <span className="truncate">{category.label}</span>
              <span
                className={cn(
                  'text-[10px] tabular-nums',
                  isActive ? 'opacity-85' : 'opacity-55'
                )}
              >
                {category.count}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
