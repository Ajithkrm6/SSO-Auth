import axios, { AxiosError } from 'axios'
import { useUserStore } from '@/store/user.store'

/**
 * Shared axios instance. All Orval-generated calls route through this
 * via the mutator. Generated paths already include /api/v1.
 * In dev, requests stay same-origin and the Vite proxy forwards them to
 * VITE_API_BASE_URL (the backend blocks cross-origin localhost calls).
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.DEV
    ? ''
    : (import.meta.env.VITE_API_BASE_URL ?? ''),
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the in-memory bearer token to every request.
apiClient.interceptors.request.use((config) => {
  const token = useUserStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 401 from any endpoint except login means the session expired:
// clear local auth state so the UI returns to the sign-in screen.
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      error instanceof AxiosError &&
      error.response?.status === 401 &&
      !error.config?.url?.includes('/User/Login')
    ) {
      useUserStore.getState().clearSession()
    }
    return Promise.reject(error)
  },
)

/**
 * Maps axios/API failures to a user-friendly message.
 * Prioritizes RFC 7807 Problem Details (`title`/`detail`), then a
 * response `message`, then status/network fallbacks.
 */
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response) {
      const data = error.response.data as
        | { title?: string; detail?: string; message?: string }
        | undefined
      if (typeof data?.title === 'string') return data.title
      if (typeof data?.detail === 'string') return data.detail
      if (typeof data?.message === 'string') return data.message
      if (error.response.status === 401) return 'Invalid email or password.'
      return `Request failed (${error.response.status}).`
    }
    if (error.code === AxiosError.ECONNABORTED) {
      return 'The request timed out. Please try again.'
    }
    return 'Cannot reach the authentication service. Is the API configured?'
  }
  return 'Something went wrong. Please try again.'
}
