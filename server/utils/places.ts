import type { H3Event } from 'h3'

const encoder = new TextEncoder()

async function hmac(password: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

/** The value of the `places-auth` cookie for someone who knows the password. */
export const generatePlacesToken = (password: string) => hmac(password, 'places-auth')

/** Compares two strings without revealing through timing where they differ. */
export async function placesSecretMatches(password: string, given: unknown, expected: string): Promise<boolean> {
  if (typeof given !== 'string' || !given) return false
  const [a, b] = await Promise.all([hmac(password, given), hmac(password, expected)])
  let difference = 0
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return difference === 0
}

/**
 * Calls the Places API for a visitor who has entered the places password.
 * The API key stays on the server; it must never go into `runtimeConfig.public`.
 */
export async function placesApi<T>(
  event: H3Event,
  path: string,
  options: { method?: 'GET' | 'POST' | 'DELETE', body?: Record<string, unknown> } = {},
): Promise<T> {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')

  const { placesPassword, placesApiUrl, placesApiKey } = useRuntimeConfig(event)

  const token = getCookie(event, 'places-auth')
  if (!placesPassword || !await placesSecretMatches(placesPassword, token, await generatePlacesToken(placesPassword))) {
    throw createError({ statusCode: 401, message: 'Enter the places password first' })
  }

  if (!placesApiUrl || !placesApiKey) {
    throw createError({ statusCode: 503, message: 'Places API not configured' })
  }

  try {
    return await $fetch<T>(`${placesApiUrl}${path}`, {
      method: options.method,
      body: options.body,
      headers: { 'x-api-key': placesApiKey },
      retry: 0,
    }) as T
  } catch (error: any) {
    // Pass on what the API says about a bad request. Anything else is not the
    // visitor's doing, and a 401/403 there means our key is wrong.
    const status = error?.response?.status
    if (status === 400 || status === 404) {
      throw createError({ statusCode: status, message: error?.data?.message || 'The Places API refused the request' })
    }
    console.error(`Places API failed: ${status ?? 'no answer'}`)
    throw createError({ statusCode: 502, message: 'The Places API did not respond properly' })
  }
}
