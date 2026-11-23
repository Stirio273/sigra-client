const API_URL = import.meta.env.VITE_API_URL;
const MOCK_USER_EMAIL = import.meta.env.VITE_MOCK_USER_EMAIL;

const buildHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (MOCK_USER_EMAIL) {
    headers["X-Mock-User"] = MOCK_USER_EMAIL;
  }

  return headers;
};

export interface ChatMessagePayload {
  message: string
  ticketId?: number
}

export interface ChatSource {
  sourceType: string
  sourceId: string
  title: string
  excerpt: string
  url?: string | null
  relevanceScore: number
}

export interface ChatReply {
  reply: string
  sources: ChatSource[]
}

export interface ChatApiResponse {
  reply?: string
  message?: string
  content?: string
  sources?: ChatSource[]
}

/** Resolves a source URL (possibly relative, e.g. "uploads/…") against the API origin. */
export function resolveSourceUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  try {
    const base = new URL(API_URL, window.location.origin)
    return new URL(url.replace(/^\/+/, ""), `${base.origin}/`).toString()
  } catch {
    return url
  }
}

export async function sendChatMessage(payload: ChatMessagePayload): Promise<ChatReply> {
  if (payload.ticketId == null) {
    throw new Error("TICKET_ID_REQUIRED")
  }

  const url = `${API_URL}/aisupport/${encodeURIComponent(String(payload.ticketId))}/ask`
  const response = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: buildHeaders(),
    body: JSON.stringify({ message: payload.message }),
  })

  if (!response.ok) {
    throw new Error(`CHAT_API_ERROR: ${response.status}`)
  }

  const data: ChatApiResponse = await response.json()
  return {
    reply: data.reply ?? data.message ?? data.content ?? "",
    sources: Array.isArray(data.sources) ? data.sources : [],
  }
}
