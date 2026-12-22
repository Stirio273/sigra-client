const ACCESS_TOKEN_KEY = "sigra_access_token"

let memoryToken: string | null = null

const readFromSession = (): string | null => {
  try {
    return sessionStorage.getItem(ACCESS_TOKEN_KEY)
  } catch {
    return null
  }
}

export const getAccessToken = (): string | null => {
  if (!memoryToken) {
    memoryToken = readFromSession()
  }

  return memoryToken
}

export const setAccessToken = (token: string): void => {
  memoryToken = token

  try {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token)
  } catch {
    // sessionStorage unavailable: keep the token in memory only
  }
}

export const clearAccessToken = (): void => {
  memoryToken = null

  try {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  } catch {
    // sessionStorage unavailable: nothing to clear
  }
}
