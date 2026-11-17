import { useState } from 'react'
import EntryForm from '../components/diary/EntryForm'
import EntryList from '../components/diary/EntryList'
import type { DiaryEntry } from '../types/diary'

interface DiaryPageProps {
  entries: DiaryEntry[]
  entriesLoading: boolean
  entriesError: string
  onRetryEntries: () => void
  onSaveEntry: (entry: DiaryEntry) => Promise<void>
  onDeleteEntry: (id: number) => Promise<void>
}

function DiaryPage({
  entries,
  entriesLoading,
  entriesError,
  onRetryEntries,
  onSaveEntry,
  onDeleteEntry,
}: DiaryPageProps) {
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [deleteError, setDeleteError] = useState('')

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
          editingEntry={editingEntry}
          onSave={onSaveEntry}
          onSaved={handleSaved}
          onCancelEdit={resetForm}
        />
        <div className="saved-entries-wrapper">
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
                entries={entries}
                loading={entriesLoading}
                error={entriesError}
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
