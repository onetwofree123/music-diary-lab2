import type { AuthUser } from '../types/auth'
import { nestApiUrl } from './config'

const authUrl = `${nestApiUrl}/auth`
const sessionKey = 'music-diary-session'

interface AuthResponse {
  accessToken: string
  user: AuthUser
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const user = value as Record<string, unknown>
  return typeof user.id === 'number'
    && typeof user.name === 'string'
    && typeof user.email === 'string'
    && typeof user.bio === 'string'
}

function isAuthResponse(value: unknown): value is AuthResponse {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const response = value as Record<string, unknown>
  return typeof response.accessToken === 'string' && isAuthUser(response.user)
}

async function readAuthResponse(response: Response): Promise<AuthResponse> {
  const data: unknown = await response.json()

  if (!response.ok) {
    const responseMessage = typeof data === 'object' && data !== null
      && 'message' in data ? data.message : null
    const message = typeof responseMessage === 'string'
      ? responseMessage
      : Array.isArray(responseMessage) && responseMessage.every(
        (item) => typeof item === 'string',
      )
        ? responseMessage.join(' ')
        : `Ошибка авторизации: HTTP ${response.status}`
    throw new Error(message)
  }

  if (!isAuthResponse(data)) {
    throw new Error('Сервер вернул данные аккаунта в неожиданном формате.')
  }

  sessionStorage.setItem(sessionKey, data.accessToken)
  return data
}

export function getAccessToken(): string | null {
  return sessionStorage.getItem(sessionKey)
}

export function clearAuthSession(): void {
  sessionStorage.removeItem(sessionKey)
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  return readAuthResponse(await fetch(`${authUrl}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  }))
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  return readAuthResponse(await fetch(`${authUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }))
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await apiFetch(`${authUrl}/me`)
  if (!response.ok) {
    throw new Error(`Не удалось проверить сессию: HTTP ${response.status}`)
  }

  const user: unknown = await response.json()
  if (!isAuthUser(user)) {
    throw new Error('Сервер вернул данные аккаунта в неожиданном формате.')
  }
  return user
}

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers)
  const token = getAccessToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(input, { ...init, headers })
  if (response.status === 401 && token) {
    clearAuthSession()
    window.dispatchEvent(new Event('music-diary:session-expired'))
  }
  return response
}
