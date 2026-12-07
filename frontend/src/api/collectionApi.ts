import type { CollectionItem } from '../types/collection'
import { apiFetch } from './authApi'
import { nestApiUrl } from './config'

const collectionUrl = `${nestApiUrl}/collection`

function isCollectionItem(value: unknown): value is CollectionItem {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const item = value as Record<string, unknown>
  return typeof item.id === 'number'
    && typeof item.trackId === 'number'
    && typeof item.addedAt === 'string'
}

export async function getCollection(): Promise<CollectionItem[]> {
  const response = await apiFetch(collectionUrl)
  if (!response.ok) {
    throw new Error(`Не удалось загрузить коллекцию: HTTP ${response.status}`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isCollectionItem)) {
    throw new Error('API вернуло коллекцию в неожиданном формате.')
  }

  return data
}

export async function addTrackToCollection(trackId: number): Promise<CollectionItem> {
  const response = await apiFetch(collectionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackId }),
  })

  if (!response.ok) {
    throw new Error(`Не удалось добавить трек в коллекцию: HTTP ${response.status}`)
  }

  const data: unknown = await response.json()
  if (!isCollectionItem(data)) {
    throw new Error('API вернуло созданную связь коллекции в неожиданном формате.')
  }

  return data
}

export async function removeTrackFromCollection(trackId: number): Promise<void> {
  const response = await apiFetch(`${collectionUrl}/${trackId}`, { method: 'DELETE' })
  if (!response.ok) {
    throw new Error(`Не удалось удалить трек из коллекции: HTTP ${response.status}`)
  }
}
