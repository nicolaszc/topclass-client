export type ProviderAvailability = 'green' | 'orange' | 'red'

export interface ProviderServiceOption {
  id: string
  label: string
  price: number
  salePrice?: number | null
  productId?: number | null
  variationId?: number | null
}

export interface ProviderProfile {
  age: number | null
  country: string | null
  residence: string | null
  state: string | null
  schedule: string | null
  height: number | null
  measures: string | null
  hair: string | null
  breast: string | null
  back: string | null
  extra: string | null
  social: {
    twitter: string | null
    instagram: string | null
    facebook: string | null
    youtube: string | null
  }
}

export interface Provider {
  id: number
  slug: string
  name: string
  title: string
  location: string
  lat?: number
  lng?: number
  phone?: string
  phoneFormatted?: string | null
  availability?: ProviderAvailability
  services: string[]
  priceFrom?: number
  salePrice?: number | null
  hasOffer?: boolean
  onlinePayment?: boolean
  serviceProductId?: number | null
  serviceOptions?: ProviderServiceOption[]
  image?: string | null
  categories: string[]
  featured?: boolean
  relatedPriority?: boolean
  rank?: 0 | 1 | 2 | 3
  description: string
  profile?: ProviderProfile
  seoTitle?: string | null
  seoDescription?: string | null
}
