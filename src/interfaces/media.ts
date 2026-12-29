export type MediaItem = {
  src: string
  type?: 'image' | 'video'
  thumb?: string
  title?: string
}

export interface ProviderPublicMediaItem {
  src: string
  thumb: string | null
  type: 'image' | 'video'
  title: string
}

export interface ProviderPrivateMediaItem {
  productId: number
  title: string
  price: number
  preview: string | null
  thumb: string | null
  duration: string | null
  type: 'image' | 'video'
}

export interface ProviderMediaBuckets {
  public: ProviderPublicMediaItem[]
  private: ProviderPrivateMediaItem[]
}

export interface ProviderMediaPayload {
  providerId: number
  providerSlug: string
  media: ProviderMediaBuckets
}
