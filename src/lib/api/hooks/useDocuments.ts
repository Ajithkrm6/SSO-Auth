import {
  useGetApiV1Documents,
  useGetApiV1UserDocuments,
} from '@/lib/api/generated/sso-auth-api'
import type { GetDocumentsResponse } from '@/lib/api/generated/sso-auth-api/rTMAuthAPI.schemas'
import { getApiErrorMessage } from '@/lib/api/client'

export interface DocumentRow {
  documentId: string
  name: string
}

/**
 * Normalizes the ErrorOr envelope into table rows. The spec types `value`
 * as a single object, but the API may return a list — handle both.
 */
function selectRows(data: unknown): DocumentRow[] {
  const envelope = data as
    | { isError?: boolean; value?: GetDocumentsResponse | GetDocumentsResponse[] }
    | GetDocumentsResponse[]
    | undefined
  if (!envelope) return []

  const value = Array.isArray(envelope) ? envelope : envelope.value
  const items = Array.isArray(value) ? value : value ? [value] : []

  return items
    .filter((item) => item.documentId)
    .map((item) => ({
      documentId: item.documentId!,
      name: item.name ?? '—',
    }))
}

function selectEnvelopeError(data: unknown): string | null {
  const envelope = data as
    | { isError?: boolean; firstError?: { description?: string | null } }
    | undefined
  if (envelope && !Array.isArray(envelope) && envelope.isError) {
    return envelope.firstError?.description ?? 'The request failed.'
  }
  return null
}

/** All documents (GET /api/v1/Documents), as table-ready rows. */
export function useDocuments() {
  const query = useGetApiV1Documents()
  return {
    rows: selectRows(query.data),
    isLoading: query.isLoading,
    error: query.error
      ? getApiErrorMessage(query.error)
      : selectEnvelopeError(query.data),
    refetch: query.refetch,
    isFetching: query.isFetching,
  }
}

/** The signed-in user's documents (GET /api/v1/User/Documents). */
export function useUserDocuments() {
  const query = useGetApiV1UserDocuments()
  return {
    rows: selectRows(query.data),
    isLoading: query.isLoading,
    error: query.error
      ? getApiErrorMessage(query.error)
      : selectEnvelopeError(query.data),
    refetch: query.refetch,
    isFetching: query.isFetching,
  }
}
