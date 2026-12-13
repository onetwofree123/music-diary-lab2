import type { Track } from '../types/track'
import { nestApiUrl } from './config'
import { apiFetch } from './authApi'

export type TrackDraft = Omit<Track, 'id' | 'isFeatured' | 'featuredOrder' | 'isFavorite' | 'addedAt'>

function isTrack(value: unknown): value is Track {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const track = value as Record<string, unknown>

  return typeof track.id === 'number'
    && typeof track.title === 'string'
    && typeof track.artist === 'string'
    && Array.isArray(track.genre)
    && track.genre.every((genre) => typeof genre === 'string')
    && typeof track.cover === 'string'
    && typeof track.rating === 'number'
    && typeof track.duration === 'string'
    && typeof track.album === 'string'
    && typeof track.releaseDate === 'string'
    && typeof track.description === 'string'
    && (track.source === undefined
      || track.source === 'local'
      || track.source === 'yandex'
      || track.source === 'youtube')
    && (track.sourceUrl === undefined || typeof track.sourceUrl === 'string')
    && (track.yandexTrackId === undefined || typeof track.yandexTrackId === 'string')
    && (track.yandexAlbumId === undefined || typeof track.yandexAlbumId === 'string')
    && (track.isFeatured === undefined || typeof track.isFeatured === 'boolean')
    && (track.featuredOrder === undefined || typeof track.featuredOrder === 'number')
    && (track.isFavorite === undefined || typeof track.isFavorite === 'boolean')
    && (track.addedAt === undefined || typeof track.addedAt === 'string')
}

export async function getTracks(): Promise<Track[]> {
  const response = await fetch(`${nestApiUrl}/tracks`)

  if (!response.ok) {
    throw new Error(`Не удалось загрузить треки: HTTP ${response.status}`)
  }

  const data: unknown = await response.json()

  if (!Array.isArray(data) || !data.every(isTrack)) {
    throw new Error('API вернуло список треков в неожиданном формате.')
  }

  return data
}

export async function getTrackById(id: number): Promise<Track> {
  const response = await fetch(`${nestApiUrl}/tracks/${id}`)

  if (!response.ok) {
    throw new Error(`Не удалось загрузить трек: HTTP ${response.status}`)
  }

  const data: unknown = await response.json()

  if (!isTrack(data)) {
    throw new Error('API вернуло трек в неожиданном формате.')
  }

  return data
}

async function readTrackResponse(response: Response): Promise<Track> {
  const data: unknown = await response.json()
  if (!response.ok) {
    const message = typeof data === 'object' && data !== null && 'message' in data
      ? data.message
      : `Не удалось сохранить трек: HTTP ${response.status}`
    throw new Error(Array.isArray(message) ? message.join(' ') : String(message))
  }
  if (!isTrack(data)) throw new Error('API вернул трек в неожиданном формате.')
  return data
}

export async function resolveYandexTrack(url: string): Promise<TrackDraft> {
  const response = await apiFetch(`${nestApiUrl}/tracks/resolve-yandex-link`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  })
  const data: unknown = await response.json()
  if (!response.ok) {
    const message = typeof data === 'object' && data !== null && 'message' in data
      ? data.message
      : `Не удалось прочитать ссылку: HTTP ${response.status}`
    throw new Error(Array.isArray(message) ? message.join(' ') : String(message))
  }
  return data as TrackDraft
}

export async function createTrack(draft: TrackDraft): Promise<Track> {
  return readTrackResponse(await apiFetch(`${nestApiUrl}/tracks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  }))
}
