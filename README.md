# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## UI and forms

Tailwind CSS and shadcn/ui are configured with the `@/` alias. Button, Card,
and Input components are available in `src/components/ui`. Add more with
`pnpm dlx shadcn@latest add <component>`. Tailwind's global preflight reset is
omitted to preserve the existing page styles.

Lucide React, Zod, Zustand, React Hook Form, and `@hookform/resolvers` are
installed for icons, validation, state, and forms.

The sign-in screen validates email/password with Zod + React Hook Form and
submits through TanStack Query + axios to the API configured in
`VITE_API_BASE_URL` (see `.env.example`). Auth state lives in a Zustand store
(`src/store/user.store.ts`). Microsoft Entra ID is not connected yet, and the
Microsoft sign-in button remains disabled until it is implemented.

### API layer structure

```
src/lib/api/
├── client.ts      # Shared axios instance (bearer token, 401 interceptor)
├── mutator.ts     # Routes Orval-generated calls through client.ts
├── hooks/         # Wrapper hooks: business logic, Zustand updates, toasts
└── generated/     # Orval output from the backend Swagger spec (never edit)
```

## API Integration Guide

This project follows a spec-driven, layered pattern (same as the k2 client):
**generate** typed hooks from the backend's OpenAPI/Swagger spec with Orval,
then **wrap** them with hand-written hooks that own the business logic.
Components never call axios or fire toasts directly.

```
Component ──▶ Wrapper hook ──▶ Generated hook ──▶ mutator ──▶ apiClient ──▶ API
 (UI only)    (store, toasts,   (types, query      (shared axios: baseURL,
               invalidation)     keys, caching)     cookies, 401 interceptor)
```

### Layer rules

| Layer | Owns | Never does |
|---|---|---|
| `generated/` (Orval) | Types, query/mutation hooks, query keys | Hand-edited — regenerate instead |
| `hooks/` (wrappers) | Zustand updates, toasts, `queryClient` invalidation, redirects, `{ onSuccess, onError }` callbacks | UI rendering |
| `client.ts` / `mutator.ts` | Base URL, cookie credentials, timeouts, 401 → clear session, error normalization (`getApiErrorMessage`) | Business logic |
| Components | Forms (React Hook Form + Zod), rendering state from hooks/store | axios calls, toasts |

### Step-by-step: integrating a new API

**1. Point Orval at the spec.** Set the API URL in `.env` (see
`.env.example`), then add a project entry in `orval.config.ts`:

```ts
myNewApi: {
  input: { target: `${process.env.VITE_MY_API_URL}/swagger/v1/swagger.json` },
  output: {
    mode: 'tags-split',
    target: './src/lib/api/generated/my-new-api/',   // one folder per spec
    client: 'react-query',
    httpClient: 'axios',
    clean: true,
    override: {
      mutator: { path: './src/lib/api/mutator.ts', name: 'customInstance' },
    },
  },
},
```

**2. Generate the API types and hooks.**

```bash
pnpm generate:api
```

This writes typed TanStack Query hooks, request/response models, and query
keys to `src/lib/api/generated/my-new-api/`. Re-run it whenever the backend
spec changes. Never edit these files by hand.

**3. Create wrapper hooks on top of the generated hooks** in
`src/lib/api/hooks/`. This is where all business logic lives — store updates,
toasts (sonner), cache invalidation, and optional caller callbacks:

```ts
// src/lib/api/hooks/useCreateWidget.ts
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import {
  usePostApiV1Widget,
  getGetApiV1WidgetQueryKey,
} from '@/lib/api/generated/my-new-api'
import { getApiErrorMessage } from '@/lib/api/client'

interface Options { onSuccess?: () => void; onError?: () => void }

export function useCreateWidget({ onSuccess, onError }: Options = {}) {
  const queryClient = useQueryClient()
  const { mutate, ...rest } = usePostApiV1Widget({
    mutation: {
      onSuccess: async () => {
        // Refresh lists that include the new record before reporting success
        await queryClient.invalidateQueries({
          queryKey: getGetApiV1WidgetQueryKey(),
        })
        toast.success('Widget created')
        onSuccess?.()
      },
      onError: (error) => {
        toast.error('Creation failed', {
          description: getApiErrorMessage(error),
        })
        onError?.()
      },
    },
  })
  return { createWidget: mutate, ...rest }
}
```

**4. Validate forms with Zod** in `src/lib/schemas.ts` and wire them with
React Hook Form (`zodResolver`). Client-side validation runs before the
mutation is ever called; server errors surface through the wrapper hook.

**5. Use the wrapper hook in the component.** Components only render state:

```tsx
const { createWidget, isPending } = useCreateWidget()
// <Button disabled={isPending} onClick={() => createWidget({ data })}>
```

### Conventions

- **pnpm only** — enforced via `preinstall` and `packageManager`.
- **Toasts fire from wrapper hooks only**, never from components.
- **Sessions are HttpOnly cookies**; no tokens in `localStorage`. The axios
  client sends credentials and clears local auth state on 401.
- **`queryClient.clear()` on login and logout** so one account never inherits
  another's cached data.
- **Query hooks** (reads) usually need no store — expose TanStack Query state
  directly. Use the Zustand store only for cross-cutting client state such as
  the authenticated user.
- **One folder per spec** under `generated/`, so multiple backends can
  coexist (`generated/sso-auth-api/`, `generated/my-new-api/`, …).

### Current status

The backend (RTM Auth API) publishes its Swagger spec at the URL in
`VITE_API_BASE_URL`; `pnpm generate:api` outputs typed hooks to
`src/lib/api/generated/sso-auth-api/`. Login uses the generated
`usePostApiV1UserLogin` via the wrapper in `src/lib/api/hooks/useAuth.ts`,
which handles the API's ErrorOr envelope (`isError`/`value`/`firstError`).
Authentication is bearer-token based: the token is kept in memory (Zustand)
and attached by an axios request interceptor — never stored in
`localStorage`. The API currently has no logout or profile endpoint, so
logout is client-side and sessions do not survive a page reload.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
