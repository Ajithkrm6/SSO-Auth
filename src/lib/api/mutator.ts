import type { AxiosRequestConfig } from 'axios'
import { apiClient } from './client'

/**
 * Orval mutator: routes generated API calls through the shared apiClient
 * so they inherit the base URL, cookie credentials, and 401 handling.
 */
export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> =>
  apiClient(config).then(({ data }) => data)

export default customInstance
