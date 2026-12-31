export type CartItemKind = 'service' | 'content'

export interface CartItem {
  key: string
  kind: CartItemKind
  providerId: number
  providerSlug: string
  providerName: string
  providerImage: string | null
  title: string
  subtitle?: string
  productId?: number | null
  variationId?: number | null
  optionId?: string | null
  price: number
  salePrice?: number | null
}

export interface PendingConfirmationItem {
  orderId: number
  orderNumber: string
  paidAt: string
  providerName: string
  serviceLabel: string
  total: number
  token: string
}

export interface CreateOrderLineItem {
  productId: number
  variationId: number | null
  title: string
  quantity: number
  unitPrice: number
  kind: CartItemKind
}

export interface CreateOrderResponse {
  orderId: number
  orderNumber: string
  orderKey: string
  total: number
  currency: string
  items: CreateOrderLineItem[]
  customer: {
    email: string
    name: string
  }
}

export interface OrderStatusItem {
  title: string
  quantity: number
  unitPrice: number
  kind: CartItemKind
}

export interface OrderStatusPayload {
  orderId: number
  orderNumber: string
  status: string
  isPaid: boolean
  total: number
  currency: string
  hasService: boolean
  hasContent: boolean
  providerName: string
  serviceLabel: string
  customerEmail?: string
  contentProductIds?: number[]
  autoCreatedCustomer?: boolean
  onboardingToken?: string | null
  items: OrderStatusItem[]
  customerConfirmUrl?: string
}

export interface ServiceConfirmContext {
  orderId: number
  orderNumber: string
  role: 'customer' | 'vendor'
  status: 'pending' | 'confirmed' | 'disputed'
  resolvedAt: string | null
  providerName: string
  serviceLabel: string
  customerName: string | null
  total: number
  paidAt: string | null
}
