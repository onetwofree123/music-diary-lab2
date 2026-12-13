import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import EntryForm from '../components/diary/EntryForm'
import EntryList from '../components/diary/EntryList'
import SearchBar from '../components/SearchBar'
import type { DiaryEntry } from '../types/diary'
import type { Track } from '../types/track'

interface DiaryPageProps {
  tracks: Track[]
  entries: DiaryEntry[]
  entriesLoading: boolean
  entriesError: string
  onRetryEntries: () => void
  onSaveEntry: (entry: DiaryEntry) => Promise<void>
  onDeleteEntry: (id: number) => Promise<void>
}

function DiaryPage({
  tracks,
  entries,
  entriesLoading,
  entriesError,
  onRetryEntries,
  onSaveEntry,
  onDeleteEntry,
}: DiaryPageProps) {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [expanded, setExpanded] = useState(() => location.hash.startsWith('#entry-'))
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [deleteError, setDeleteError] = useState('')
  useEffect(() => {
    if (!expanded || !location.hash.startsWith('#entry-')) {
      return
    }

    document.getElementById(location.hash.slice(1))?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [entries.length, expanded, location.hash])

  const requestedTrackId = Number(searchParams.get('trackId'))
  const initialTrackId = Number.isInteger(requestedTrackId) && requestedTrackId > 0
    ? requestedTrackId
    : undefined
  const filteredEntries = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    const matchingEntries = entries.filter((entry) => {
      if (!normalizedQuery) {
        return true
      }

      const track = tracks.find((item) => item.id === entry.trackId)
      const searchableText = `${track?.title ?? ''} ${track?.artist ?? ''}`.toLocaleLowerCase()
      return searchableText.includes(normalizedQuery)
    })

    return matchingEntries.sort((first, second) => {
      const dateComparison = first.dateHeard.localeCompare(second.dateHeard)
      return sortOrder === 'newest' ? -dateComparison : dateComparison
    })
  }, [entries, query, sortOrder, tracks])

  function resetForm(): void {
    setEditingEntry(null)
    setFormKey((key) => key + 1)
  }

  function startEditing(entry: DiaryEntry): void {
    setEditingEntry(entry)
    setFormKey((key) => key + 1)
    setDeleteError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSaved(): void {
    resetForm()
    setExpanded(true)
  }

  async function handleDelete(id: number): Promise<void> {
    if (!window.confirm('Удалить эту запись из дневника?')) {
      return
    }

    setDeletingId(id)
    setDeleteError('')
    try {
      await onDeleteEntry(id)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Не удалось удалить запись.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Дневник</h1>
      </header>
      <section className="content-block">
        <EntryForm
          key={formKey}
          tracks={tracks}
          initialTrackId={initialTrackId}
          editingEntry={editingEntry}
          onSave={onSaveEntry}
          onSaved={handleSaved}
          onCancelEdit={resetForm}
        />
        <div className="saved-entries-wrapper">
          <div className="diary-toolbar">
            <SearchBar
              value={query}
              onSearchChange={setQuery}
              label="Поиск по дневнику"
              placeholder="Название трека или исполнитель"
            />
            <label className="form-field diary-sort">
              <span>Сортировка по дате</span>
              <select
                value={sortOrder}
                onChange={(event) => {
                  setSortOrder(event.target.value === 'oldest' ? 'oldest' : 'newest')
                }}
              >
                <option value="newest">Сначала новые</option>
                <option value="oldest">Сначала старые</option>
              </select>
            </label>
          </div>
          <button
            className="saved-entries-toggle"
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((isExpanded) => !isExpanded)}
          >
            <span>Сохранённые записи</span>
            <span className="saved-entry-count">{entries.length}</span>
          </button>
          {expanded && (
            <div className="saved-entries-panel">
              {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
              <EntryList
                entries={filteredEntries}
                tracks={tracks}
                loading={entriesLoading}
                error={entriesError}
                emptyMessage={
                  query.trim()
                    ? 'По запросу записи не найдены.'
                    : 'Записей пока нет.'
                }
                deletingId={deletingId}
                onRetry={onRetryEntries}
                onEdit={startEditing}
                onDelete={(id) => void handleDelete(id)}
              />
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default DiaryPage
