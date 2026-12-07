import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useUserStore } from '@/store/user.store'

/**
 * Guards private routes: unauthenticated users are sent to /login,
 * remembering where they came from (restored after sign-in).
 */
export function ProtectedRoute() {
  const status = useUserStore((state) => state.status)
  const location = useLocation()

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

/**
 * Guards public-only routes (login): authenticated users are sent
 * to the dashboard.
 */
export function PublicOnlyRoute() {
  const status = useUserStore((state) => state.status)

  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}
