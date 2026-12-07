import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .email('Enter a valid email address')
    .min(1, 'Email is required'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
})

export type LoginFormData = z.infer<typeof loginSchema>

/** Signed-in user shape used by the UI and store. */
export interface User {
  id: string
  email: string
  name?: string
}
