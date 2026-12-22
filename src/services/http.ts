import { getAccessToken } from "@/lib/authToken"

const MOCK_USER_EMAIL = import.meta.env.VITE_MOCK_USER_EMAIL

const buildBaseHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {}

  if (MOCK_USER_EMAIL) {
    headers["X-Mock-User"] = MOCK_USER_EMAIL
  }

  const accessToken = getAccessToken()
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  return headers
}

/** JSON request headers, including the Bearer token when available. */
export const buildHeaders = (): Record<string, string> => ({
  "Content-Type": "application/json",
  ...buildBaseHeaders(),
})

/**
 * Upload headers (no Content-Type, so the browser sets the multipart
 * boundary), including the Bearer token when available.
 */
export const buildUploadHeaders = (): Record<string, string> =>
  buildBaseHeaders()
