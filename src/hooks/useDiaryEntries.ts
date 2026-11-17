import { useEffect, useState } from 'react'
import {
  createDiaryEntry,
  deleteDiaryEntry,
  getDiaryEntries,
  isDiaryEntry,
  updateDiaryEntry,
} from '../api/diaryApi'
import type { DiaryEntry } from '../types/diary'

export type DiaryEntriesState =
  | { status: 'loading' }
  | { status: 'success' }
  | { status: 'error'; message: string }

async function loadAndMigrateDiaryEntries(): Promise<DiaryEntry[]> {
  const apiEntries = await getDiaryEntries()
  const savedEntries = window.localStorage.getItem('music-diary-entries')

  if (!savedEntries) {
    return apiEntries
  }

  const parsedEntries: unknown = JSON.parse(savedEntries)
  if (!Array.isArray(parsedEntries) || !parsedEntries.every(isDiaryEntry)) {
    throw new Error('Сохранённые локально записи имеют неверный формат.')
  }

  const missingEntries = parsedEntries.filter(
    (storedEntry) => !apiEntries.some((apiEntry) => apiEntry.id === storedEntry.id),
  )
  const migratedEntries = await Promise.all(missingEntries.map(createDiaryEntry))
  window.localStorage.removeItem('music-diary-entries')

  return [...migratedEntries, ...apiEntries]
}

let pendingDiaryLoad: Promise<DiaryEntry[]> | null = null

function getDiaryEntriesWithMigration(): Promise<DiaryEntry[]> {
  if (pendingDiaryLoad) {
    return pendingDiaryLoad
  }

  const loadPromise = loadAndMigrateDiaryEntries().finally(() => {
    if (pendingDiaryLoad === loadPromise) {
      pendingDiaryLoad = null
    }
  })
  pendingDiaryLoad = loadPromise
  return loadPromise
}

export function useDiaryEntries(): {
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

    getDiaryEntriesWithMigration()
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
  }, [reloadKey])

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
