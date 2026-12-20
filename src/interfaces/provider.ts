export type ProviderAvailability = 'green' | 'orange' | 'red'

export interface Provider {
  id: number
  slug: string
  name: string
  title: string
  location: string
  lat?: number
  lng?: number
  phone?: string
  availability?: ProviderAvailability
  services: string[]
  priceFrom?: number
  image?: string | null
  categories: string[]   
  featured?: boolean
  rank?: 0 | 1 | 2 | 3  
  description: string   
}
