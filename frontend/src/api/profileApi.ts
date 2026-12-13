import type { Profile } from '../types/profile'
import { apiFetch } from './authApi'
import { nestApiUrl } from './config'

const profileUrl = `${nestApiUrl}/profile`

function isProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const profile = value as Record<string, unknown>
  return typeof profile.id === 'number'
    && typeof profile.name === 'string'
    && typeof profile.email === 'string'
    && typeof profile.bio === 'string'
}

async function readProfile(response: Response, action: string): Promise<Profile> {
  if (!response.ok) {
    throw new Error(`${action}: HTTP ${response.status}`)
  }

  const data: unknown = await response.json()
  if (!isProfile(data)) {
    throw new Error('API вернуло профиль в неожиданном формате.')
  }

  return data
}

export async function getProfile(): Promise<Profile> {
  return readProfile(await apiFetch(profileUrl), 'Не удалось загрузить профиль')
}

export async function updateProfile(profile: Profile): Promise<Profile> {
  return readProfile(
    await apiFetch(profileUrl, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: profile.name,
        email: profile.email,
        bio: profile.bio,
}),
    }),
    'Не удалось сохранить профиль',
  )
}
