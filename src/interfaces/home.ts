export interface MoodMediaItem {
  type: 'image' | 'video'
  src: string
  thumb: string | null
  duration: number
}

export interface ProviderMoodEntry {
  providerId: number
  slug: string
  name: string
  image: string | null
  location: string
  availability: 'green' | 'orange' | 'red'
  items: MoodMediaItem[]
}

export interface MoodsPayload {
  maxItemsPerProvider: number
  imageDurationSec: number
  videoMaxDurationSec: number
  providers: ProviderMoodEntry[]
}

export interface HeroBannerSlide {
  id: string
  source: 'admin' | 'provider'
  position?: number
  providerId?: number
  providerSlug?: string
  image: string
  eyebrow: string
  title: string
  subtitle: string
  cta: string
  ctaUrl: string
}

export interface HeroBannersPayload {
  maxSlides: number
  adminBanners: HeroBannerSlide[]
  providerBanners: HeroBannerSlide[]
}
