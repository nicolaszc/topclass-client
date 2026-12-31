export type ComparisonCellValue = 'yes' | 'partial' | 'no'

export interface LandingFeatureItem {
  icon: string
  title: string
  description: string
  fullWidth?: boolean
}

export interface LandingPricingCard {
  title: string
  price: string
  originalPrice?: string
  period?: string
  highlighted?: boolean
  promoTitle?: string
  promoPrice?: string
  bullets: string[]
  footnotes?: string[]
  ctaLabel?: string
  ctaUrl?: string
  transferInfo?: string
}

export interface LandingComparisonRow {
  label: string
  sublabel?: string
  badge?: string
  other: ComparisonCellValue
  competitor: ComparisonCellValue
  us: ComparisonCellValue
}

export interface CampaignLandingContent {
  heroTitle: string
  heroSubtitle: string
  heroCtaLogin: string
  heroCtaActivate: string
  heroFormNoteActive: string
  heroFormNotePending: string
  featuresTitle: string
  featuresSubtitle: string
  featuresCtaLabel: string
  features: LandingFeatureItem[]
  pricingTitle: string
  pricingCards: LandingPricingCard[]
  comparisonTitle: string
  colOtherLabel: string
  colCompetitorLabel: string
  colUsLabel: string
  comparisonRows: LandingComparisonRow[]
  finalCtaTitle: string
  finalCtaSubtitle: string
  finalCtaButtonLabel: string
  finalCtaButtonUrl: string
}
