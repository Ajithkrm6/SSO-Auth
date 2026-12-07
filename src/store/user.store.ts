import { create } from 'zustand'
import type { User } from '../lib/schemas'

export type AuthStatus = 'idle' | 'authenticating' | 'authenticated' | 'error'

interface UserState {
  user: User | null
  /** Bearer token kept in memory only — never in localStorage. */
  token: string | null
  status: AuthStatus
  error: string | null
  setAuthenticating: () => void
  setSession: (user: User, token: string | null) => void
  setError: (message: string) => void
  clearSession: () => void
}

/**
 * Client-side auth state. The token lives in memory for the tab's lifetime;
 * a page reload requires signing in again (the API has no session endpoint).
 */
export const useUserStore = create<UserState>()((set) => ({
  user: null,
  token: null,
  status: 'idle',
  error: null,
  setAuthenticating: () => set({ status: 'authenticating', error: null }),
  setSession: (user, token) =>
    set({ user, token, status: 'authenticated', error: null }),
  setError: (message) =>
    set({ user: null, token: null, status: 'error', error: message }),
  clearSession: () =>
    set({ user: null, token: null, status: 'idle', error: null }),
}))

/** Convenience selector for components that only need the user. */
export const useUser = () => useUserStore((state) => state.user)
