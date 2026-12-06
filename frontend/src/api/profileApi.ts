import type { Profile } from '../types/profile'
import { jsonServerApiUrl } from './config'

const profileUrl = `${jsonServerApiUrl}/profile`

function isProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const profile = value as Record<string, unknown>
  return profile.id === 1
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
  return readProfile(await fetch(profileUrl), 'Не удалось загрузить профиль')
}

export async function updateProfile(profile: Profile): Promise<Profile> {
  return readProfile(
    await fetch(profileUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    }),
    'Не удалось сохранить профиль',
  )
}
