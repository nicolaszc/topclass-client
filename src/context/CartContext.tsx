'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import type { CartItem } from '@/interfaces/commerce'
import { useUI } from '@/context/UIContext'

const STORAGE_KEY = 'tc_fast_cart_v1'
const EMPTY_ITEMS: CartItem[] = []

let cachedItems: CartItem[] | null = null
const listeners = new Set<() => void>()

function emitChange() {
  listeners.forEach((listener) => listener())
}

function readItemsFromStorage(): CartItem[] {
  if (typeof window === 'undefined') {
    return EMPTY_ITEMS
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_ITEMS
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return EMPTY_ITEMS
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CartItem).key === 'string' &&
        ((item as CartItem).kind === 'service' || (item as CartItem).kind === 'content') &&
        typeof (item as CartItem).price === 'number'
    )
  } catch {
    return EMPTY_ITEMS
  }
}

function getClientSnapshot(): CartItem[] {
  if (cachedItems === null) {
    cachedItems = readItemsFromStorage()
  }
  return cachedItems
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_ITEMS
}

function setStoreItems(next: CartItem[]) {
  cachedItems = next
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore quota / privacy mode errors
    }
  }
  emitChange()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(listener)
    }
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedItems = readItemsFromStorage()
      emitChange()
    }
  }

  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export interface AddServiceInput {
  providerId: number
  providerSlug: string
  providerName: string
  providerImage?: string | null
  optionId: string
  label: string
  productId?: number | null
  variationId?: number | null
  price: number
  salePrice?: number | null
}

export interface AddContentInput {
  providerId: number
  providerSlug: string
  providerName: string
  providerImage?: string | null
  productId: number
  title: string
  price: number
  thumb?: string | null
}

interface CartContextValue {
  items: CartItem[]
  itemCount: number
  subtotal: number
  isOpen: boolean
  hasOpenedOnce: boolean
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  addServiceItem: (input: AddServiceInput) => void
  addContentItem: (input: AddContentInput) => void
  removeItem: (key: string) => void
  clearCart: () => void
  hasProduct: (productId: number) => boolean
}

const CartContext = createContext<CartContextValue | null>(null)

export function getCartItemEffectivePrice(item: CartItem): number {
  if (item.salePrice && item.salePrice > 0 && item.salePrice < item.price) {
    return item.salePrice
  }
  return item.price
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { actions: uiActions } = useUI()
  const items = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot)
  const [isOpen, setIsOpen] = useState(false)
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false)

  const openCart = useCallback(() => {
    uiActions.closeDock()
    uiActions.requestSearch('close')
    setHasOpenedOnce(true)
    setIsOpen(true)
  }, [uiActions])

  const closeCart = useCallback(() => {
    setIsOpen(false)
  }, [])

  const toggleCart = useCallback(() => {
    setHasOpenedOnce(true)
    setIsOpen((prev) => {
      const next = !prev
      if (next) {
        uiActions.closeDock()
        uiActions.requestSearch('close')
      }
      return next
    })
  }, [uiActions])

  const addServiceItem = useCallback(
    (input: AddServiceInput) => {
      const key = `service:${input.providerId}`
      const newItem: CartItem = {
        key,
        kind: 'service',
        providerId: input.providerId,
        providerSlug: input.providerSlug,
        providerName: input.providerName,
        providerImage: input.providerImage ?? null,
        title: `Servicio – ${input.providerName}`,
        subtitle: input.label,
        productId: input.productId ?? null,
        variationId: input.variationId ?? null,
        optionId: input.optionId,
        price: input.price,
        salePrice: input.salePrice ?? null,
      }

      const current = getClientSnapshot()
      const filtered = current.filter((item) => item.key !== key)
      setStoreItems([newItem, ...filtered])
      openCart()
    },
    [openCart]
  )

  const addContentItem = useCallback(
    (input: AddContentInput) => {
      const key = `content:${input.productId}`
      const current = getClientSnapshot()
      const exists = current.some((item) => item.key === key)

      if (!exists) {
        const newItem: CartItem = {
          key,
          kind: 'content',
          providerId: input.providerId,
          providerSlug: input.providerSlug,
          providerName: input.providerName,
          providerImage: input.thumb ?? input.providerImage ?? null,
          title: input.title,
          subtitle: input.providerName,
          productId: input.productId,
          price: input.price,
        }
        setStoreItems([...current, newItem])
      }
      openCart()
    },
    [openCart]
  )

  const removeItem = useCallback((key: string) => {
    const current = getClientSnapshot()
    setStoreItems(current.filter((item) => item.key !== key))
  }, [])

  const clearCart = useCallback(() => {
    setStoreItems(EMPTY_ITEMS)
  }, [])

  const hasProduct = useCallback(
    (productId: number) =>
      items.some((item) => item.kind === 'content' && item.productId === productId),
    [items]
  )

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + getCartItemEffectivePrice(item), 0),
    [items]
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.length,
      subtotal,
      isOpen,
      hasOpenedOnce,
      openCart,
      closeCart,
      toggleCart,
      addServiceItem,
      addContentItem,
      removeItem,
      clearCart,
      hasProduct,
    }),
    [
      items,
      subtotal,
      isOpen,
      hasOpenedOnce,
      openCart,
      closeCart,
      toggleCart,
      addServiceItem,
      addContentItem,
      removeItem,
      clearCart,
      hasProduct,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within <CartProvider />')
  }
  return ctx
}
