import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { usePostApiV1UserLogin } from '@/lib/api/generated/sso-auth-api'
import type {
  LoginResponse,
  LoginResponseErrorOr,
} from '@/lib/api/generated/sso-auth-api/rTMAuthAPI.schemas'
import { getApiErrorMessage } from '@/lib/api/client'
import type { LoginFormData } from '@/lib/schemas'
import { useUserStore } from '@/store/user.store'

/** Optional callbacks, run alongside built-in toasts and store updates. */
interface AuthMutationOptions {
  onSuccess?: () => void
  onError?: () => void
}

/**
 * Login wrapper over the generated usePostApiV1UserLogin hook.
 * Owns store updates, toasts, and cache hygiene — components only render.
 * Handles the API's ErrorOr envelope: HTTP 200 may still carry isError.
 */
export function useLogin({ onSuccess, onError }: AuthMutationOptions = {}) {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { setAuthenticating, setSession, setError } = useUserStore()

  // The login response has no email; remember the submitted one.
  const emailRef = useRef('')

  const reportFailure = (message: string) => {
    setError(message)
    toast.error('Login failed', { description: message })
    onError?.()
  }

  const { mutate, isPending } = usePostApiV1UserLogin({
    mutation: {
      onMutate: () => setAuthenticating(),
      onSuccess: (data) => {
        // The spec declares an ErrorOr envelope, but on success the API
        // returns the LoginResponse directly — accept both shapes.
        const envelope = data as LoginResponseErrorOr & LoginResponse
        const result = envelope.value ?? envelope
        if (envelope.isError || result.success !== true || !result.appUserId) {
          reportFailure(
            envelope.firstError?.description ??
              'Login failed. Please check your credentials.',
          )
          return
        }

        // Drop any cached data from a previous session
        queryClient.clear()
        setSession(
          { id: result.appUserId, email: emailRef.current },
          result.token ?? null,
        )
        toast.success('Login successful', {
          description: `Welcome back, ${emailRef.current.split('@')[0]}!`,
        })

        // Return to the page the user originally wanted, if any
        const from = (location.state as { from?: string } | null)?.from
        navigate(from ?? '/dashboard', { replace: true })
        onSuccess?.()
      },
      onError: (error) => reportFailure(getApiErrorMessage(error)),
    },
  })

  return {
    login: (credentials: LoginFormData) => {
      emailRef.current = credentials.email
      mutate({ data: credentials })
    },
    isPending,
  }
}

/**
 * Client-side logout. The RTM Auth API has no logout endpoint; the bearer
 * token lives in memory only, so clearing local state ends the session.
 */
export function useLogout({ onSuccess }: AuthMutationOptions = {}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clearSession = useUserStore((state) => state.clearSession)

  const logout = () => {
    clearSession()
    // Server data is per-user; drop it so the next account starts fresh
    queryClient.clear()
    toast.success('Logged out', {
      description: 'You have been successfully logged out.',
    })
    navigate('/login', { replace: true })
    onSuccess?.()
  }

  return { logout, isPending: false }
}
