import { useEffect, useState } from 'react'
import {
  createDiaryEntry,
  deleteDiaryEntry,
  getDiaryEntries,
  isDiaryEntry,
  updateDiaryEntry,
} from '../api/diaryApi'
import { getTracks } from '../api/tracksApi'
import type { DiaryEntry } from '../types/diary'
import type { Track } from '../types/track'

export type DiaryEntriesState =
  | { status: 'loading' }
  | { status: 'success' }
  | { status: 'error'; message: string }

interface LegacyDiaryEntry extends Omit<DiaryEntry, 'trackId'> {
  trackTitle: string
  artist: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isLegacyDiaryEntry(value: unknown): value is LegacyDiaryEntry {
  if (
    !isRecord(value)
    || typeof value.trackTitle !== 'string'
    || typeof value.artist !== 'string'
  ) {
    return false
  }

  return isDiaryEntry({ ...value, trackId: 1 })
}

function normalizeLegacyDiaryEntry(value: unknown, tracks: Track[]): DiaryEntry {
  if (isDiaryEntry(value)) {
    return value
  }

  if (!isLegacyDiaryEntry(value)) {
    throw new Error('Сохранённая запись дневника имеет неверный формат.')
  }

  const normalize = (text: string) => text.trim().toLocaleLowerCase()
  const track = tracks.find(
    (item) =>
      normalize(item.title) === normalize(value.trackTitle)
      && normalize(item.artist) === normalize(value.artist),
  )

  if (!track) {
    throw new Error(
      `Не удалось найти трек «${value.trackTitle}» — ${value.artist} для старой записи.`,
    )
  }

  return {
    id: value.id,
    trackId: track.id,
    dateHeard: value.dateHeard,
    rating: value.rating,
    emotion: value.emotion,
    notes: value.notes,
    ...(value.memory && { memory: value.memory }),
  }
}

async function loadAndMigrateDiaryEntries(): Promise<DiaryEntry[]> {
  const apiEntries = await getDiaryEntries()
  const savedEntries = window.localStorage.getItem('music-diary-entries')

  if (!savedEntries) {
    return apiEntries
  }

  const parsedEntries: unknown = JSON.parse(savedEntries)
  if (!Array.isArray(parsedEntries)) {
    throw new Error('Сохранённые локально записи имеют неверный формат.')
  }

  const tracks = await getTracks()
  const normalizedEntries = parsedEntries.map(
    (entry) => normalizeLegacyDiaryEntry(entry, tracks),
  )
  const missingEntries = normalizedEntries.filter(
    (storedEntry) => !apiEntries.some((apiEntry) => apiEntry.id === storedEntry.id),
  )
  const migratedEntries = await Promise.all(missingEntries.map(createDiaryEntry))
  window.localStorage.removeItem('music-diary-entries')

  return [...migratedEntries, ...apiEntries]
}

const pendingDiaryLoads = new Map<number, Promise<DiaryEntry[]>>()

function getDiaryEntriesWithMigration(userId: number): Promise<DiaryEntry[]> {
  const pendingLoad = pendingDiaryLoads.get(userId)
  if (pendingLoad) {
    return pendingLoad
  }

  const loadPromise = loadAndMigrateDiaryEntries().finally(() => {
    if (pendingDiaryLoads.get(userId) === loadPromise) {
      pendingDiaryLoads.delete(userId)
    }
  })
  pendingDiaryLoads.set(userId, loadPromise)
  return loadPromise
}

export function useDiaryEntries(userId: number): {
  entries: DiaryEntry[]
  state: DiaryEntriesState
  retry: () => void
  save: (entry: DiaryEntry) => Promise<void>
  remove: (id: number) => Promise<void>
} {
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [state, setState] = useState<DiaryEntriesState>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true

    getDiaryEntriesWithMigration(userId)
      .then((loadedEntries) => {
        if (isActive) {
          setEntries(loadedEntries)
          setState({ status: 'success' })
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setState({
            status: 'error',
            message: error instanceof Error
              ? error.message
              : 'Не удалось загрузить записи дневника.',
          })
        }
      })

    return () => {
      isActive = false
    }
  }, [reloadKey, userId])

  function retry(): void {
    setState({ status: 'loading' })
    setReloadKey((key) => key + 1)
  }

  async function save(entry: DiaryEntry): Promise<void> {
    const exists = entries.some((item) => item.id === entry.id)
    const savedEntry = exists
      ? await updateDiaryEntry(entry)
      : await createDiaryEntry(entry)

    setEntries((currentEntries) => {
      const alreadyExists = currentEntries.some((item) => item.id === savedEntry.id)
      return alreadyExists
        ? currentEntries.map((item) => (item.id === savedEntry.id ? savedEntry : item))
        : [savedEntry, ...currentEntries]
    })
  }

  async function remove(id: number): Promise<void> {
    await deleteDiaryEntry(id)
    setEntries((currentEntries) => currentEntries.filter((entry) => entry.id !== id))
  }

  return { entries, state, retry, save, remove }
}
