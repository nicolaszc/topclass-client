'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthUser } from '@/interfaces/auth'
import { useUI } from '@/context/UIContext'

export type AuthDrawerMode = 'login' | 'register'

export interface OpenAuthDrawerOptions {
  mode?: AuthDrawerMode
  email?: string
  redirectTo?: string | null
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  needsPasswordSetup: boolean
  drawerOpen: boolean
  hasOpenedOnce: boolean
  drawerMode: AuthDrawerMode
  prefilledEmail: string
  redirectTo: string | null
  openAuthDrawer: (opts?: OpenAuthDrawerOptions) => void
  closeAuthDrawer: () => void
  setDrawerMode: (mode: AuthDrawerMode) => void
  refreshUser: () => Promise<AuthUser | null>
  setUserState: (user: AuthUser | null, needsSetup?: boolean) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { actions: uiActions } = useUI()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState(false)
  const [loading, setLoading] = useState(true)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false)
  const [drawerMode, setDrawerMode] = useState<AuthDrawerMode>('login')
  const [prefilledEmail, setPrefilledEmail] = useState('')
  const [redirectTo, setRedirectTo] = useState<string | null>(null)

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' })
      if (!res.ok) {
        setUser(null)
        setNeedsPasswordSetup(false)
        return null
      }
      const data = (await res.json()) as {
        user?: AuthUser | null
        needsPasswordSetup?: boolean
      }
      const nextUser = data.user ?? null
      setUser(nextUser)
      setNeedsPasswordSetup(Boolean(data.needsPasswordSetup))
      return nextUser
    } catch {
      setUser(null)
      setNeedsPasswordSetup(false)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const loadSession = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' })
        if (cancelled) return
        if (!res.ok) {
          setUser(null)
          setNeedsPasswordSetup(false)
          return
        }
        const data = (await res.json()) as {
          user?: AuthUser | null
          needsPasswordSetup?: boolean
        }
        if (cancelled) return
        setUser(data.user ?? null)
        setNeedsPasswordSetup(Boolean(data.needsPasswordSetup))
      } catch {
        if (!cancelled) {
          setUser(null)
          setNeedsPasswordSetup(false)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadSession()
    return () => {
      cancelled = true
    }
  }, [])

  const openAuthDrawer = useCallback(
    (opts?: OpenAuthDrawerOptions) => {
      uiActions.closeDock()
      uiActions.requestSearch('close')
      if (opts?.mode) setDrawerMode(opts.mode)
      if (typeof opts?.email === 'string') setPrefilledEmail(opts.email)
      if (opts?.redirectTo !== undefined) setRedirectTo(opts.redirectTo)
      setHasOpenedOnce(true)
      setDrawerOpen(true)
    },
    [uiActions]
  )

  const closeAuthDrawer = useCallback(() => {
    setDrawerOpen(false)
  }, [])

  const setUserState = useCallback((nextUser: AuthUser | null, needsSetup = false) => {
    setUser(nextUser)
    setNeedsPasswordSetup(needsSetup)
  }, [])

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    setUser(null)
    setNeedsPasswordSetup(false)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      needsPasswordSetup,
      drawerOpen,
      hasOpenedOnce,
      drawerMode,
      prefilledEmail,
      redirectTo,
      openAuthDrawer,
      closeAuthDrawer,
      setDrawerMode,
      refreshUser,
      setUserState,
      logout,
    }),
    [
      user,
      loading,
      needsPasswordSetup,
      drawerOpen,
      hasOpenedOnce,
      drawerMode,
      prefilledEmail,
      redirectTo,
      openAuthDrawer,
      closeAuthDrawer,
      refreshUser,
      setUserState,
      logout,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within <AuthProvider />')
  }
  return ctx
}
