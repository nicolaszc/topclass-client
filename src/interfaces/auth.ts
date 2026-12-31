export interface AuthUser {
  id: number
  email: string
  firstName: string
  lastName: string
  displayName: string
  phone: string
  roles: string[]
  isAdmin: boolean
  isVendor: boolean
  wpAdminUrl: string | null
}

export interface PurchasedContentItem {
  productId: number
  title: string
  authorName: string
  authorSlug: string
  thumb: string | null
  duration: string | null
  purchasedAt: string
  orderId: number
  orderNumber: string
}

export interface AccountOrderItem {
  orderId: number
  orderNumber: string
  status: string
  isPaid: boolean
  createdAt: string
  total: number
  currency: string
  hasService: boolean
  hasContent: boolean
  providerName: string
  serviceLabel: string
  customerVbStatus: 'pending' | 'confirmed' | 'disputed' | null
  confirmUrl: string | null
  items: Array<{
    productId: number
    title: string
    unitPrice: number
    kind: 'service' | 'content'
  }>
}

export interface StreamMetaPayload {
  productId: number
  title: string
  authorName: string
  authorSlug: string
  publishedAt: string
  thumb: string | null
  hlsBaseUrl: string
  segmentDuration: number
  durationSec: number
  width: number
  height: number
  orientation: 'landscape' | 'portrait'
  introCaption: string
  outroCaption: string
}

export interface CloudFrontSignedCookies {
  policy: string
  signature: string
  keyPairId: string
  expires: number
}
