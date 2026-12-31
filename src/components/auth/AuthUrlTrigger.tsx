'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import type { AuthUser } from '@/interfaces/auth'

/**
 * Watches URL query params (`?openAuth=1&email=...&next=...` or `?claim=1&order=...&key=...&token=...`)
 * so email links and post-purchase links open the Auth Offcanvas or claim first-time accounts seamlessly.
 */
export default function AuthUrlTrigger() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { openAuthDrawer, setUserState } = useAuth()
  const handledKeyRef = useRef<string>('')

  useEffect(() => {
    const queryKey = `${pathname}?${searchParams.toString()}`
    if (handledKeyRef.current === queryKey) return

    const claim = searchParams.get('claim')
    if (claim === '1') {
      const orderId = searchParams.get('order') || ''
      const orderKey = searchParams.get('key') || ''
      const token = searchParams.get('token') || ''
      const next = searchParams.get('next') || '/mi-cuenta'
      if (orderId && orderKey && token) {
        handledKeyRef.current = queryKey
        void (async () => {
          try {
            const res = await fetch('/api/auth/claim-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId: Number(orderId), orderKey, token }),
            })
            const data = (await res.json().catch(() => ({}))) as { user?: AuthUser }
            if (res.ok && data.user) {
              setUserState(data.user, true)
              router.replace(`/mi-cuenta/datos?setupPassword=1&next=${encodeURIComponent(next)}`)
              return
            }
          } catch {
            // Fall back to login drawer
          }
          openAuthDrawer({ mode: 'login', redirectTo: next })
        })()
        return
      }
    }

    if (searchParams.get('openAuth') === '1') {
      handledKeyRef.current = queryKey
      const email = searchParams.get('email') || ''
      const next = searchParams.get('next') || pathname
      openAuthDrawer({
        mode: 'login',
        email,
        redirectTo: next,
      })
    }
  }, [pathname, searchParams, openAuthDrawer, setUserState, router])

  return null
}
