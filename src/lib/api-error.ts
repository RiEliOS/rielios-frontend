import { isAxiosError } from 'axios'

/** The message the API sent with a failed request, or `fallback` when there is none (e.g. network failure). */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!isAxiosError(error)) return fallback
  const message: unknown = error.response?.data?.message
  // Validation errors arrive as a list, everything else as a string.
  if (Array.isArray(message)) return message.join('. ') || fallback
  return typeof message === 'string' && message ? message : fallback
}
