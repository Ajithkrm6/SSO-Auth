import { defineConfig } from 'orval'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

/**
 * Orval Configuration — Multi-Spec Support
 *
 * Generates typed TanStack Query hooks + axios calls from the backend's
 * OpenAPI/Swagger spec. Mirrors the k2 client structure:
 * - generated code:   src/lib/api/generated/{spec-name}/   (never edit)
 * - wrapper hooks:    src/lib/api/hooks/                   (business logic,
 *                     toasts, store updates)
 *
 * Usage: set VITE_API_BASE_URL in .env, then run `pnpm generate:api`.
 *
 * Adding a new spec: add a project entry below pointing at its swagger URL
 * and a distinct output folder, then create wrapper hooks for it.
 */
export default defineConfig({
  ssoAuthApi: {
    input: {
      target: `${process.env.VITE_API_BASE_URL}/swagger/v1/swagger.json`,
    },
    output: {
      mode: 'tags-split',
      target: './src/lib/api/generated/sso-auth-api/',
      client: 'react-query',
      httpClient: 'axios',
      clean: true,
      override: {
        // Route generated calls through the shared apiClient
        // (baseURL, cookies, 401 interceptor).
        mutator: {
          path: './src/lib/api/mutator.ts',
          name: 'customInstance',
        },
      },
    },
  },
})
