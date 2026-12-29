'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faImage, faVideo } from '@fortawesome/free-solid-svg-icons'
import { cn } from '@/lib/utils'

interface Props {
  imageCount: number
  videoCount: number
  activeFilter?: 'all' | 'image' | 'video'
  onToggleFilter?: (type: 'image' | 'video') => void
  className?: string
}

export default function MediaCounter({
  imageCount,
  videoCount,
  activeFilter = 'all',
  onToggleFilter,
  className,
}: Props) {
  if (imageCount <= 0 && videoCount <= 0) {
    return null
  }

  const isInteractive = typeof onToggleFilter === 'function'

  const renderItem = (
    type: 'image' | 'video',
    count: number,
    icon: typeof faImage,
    label: string
  ) => {
    if (count <= 0) return null

    if (isInteractive) {
      const isActive = activeFilter === type
      return (
        <button
          type="button"
          onClick={() => onToggleFilter(type)}
          aria-pressed={isActive}
          aria-label={label}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-3 py-1 transition cursor-pointer',
            isActive
              ? 'bg-(--brand-accent)/25 text-(--brand-accent)'
              : 'text-white/75 hover:bg-white/10 hover:text-white'
          )}
        >
          <FontAwesomeIcon icon={icon} className="text-base" />
          <span>{count}</span>
        </button>
      )
    }

    return (
      <span
        aria-label={label}
        className="flex items-center gap-1.5 px-2 py-1 text-white/85"
      >
        <FontAwesomeIcon icon={icon} className="text-base" />
        <span>{count}</span>
      </span>
    )
  }

  return (
    <div className={cn('flex items-center gap-1.5 text-sm', className)}>
      {renderItem('image', imageCount, faImage, `${imageCount} fotos`)}
      {renderItem('video', videoCount, faVideo, `${videoCount} videos`)}
    </div>
  )
}
