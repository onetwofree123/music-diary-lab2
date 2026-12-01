import type { DiaryEntry } from '../../types/diary'
import type { Track } from '../../types/track'
import EntryCard from './EntryCard'

interface EntryListProps {
  entries: DiaryEntry[]
  tracks: Track[]
  loading: boolean
  error: string
  emptyMessage?: string
  deletingId: number | null
  onRetry: () => void
  onEdit: (entry: DiaryEntry) => void
  onDelete: (id: number) => void
}

function EntryList({
  entries,
  tracks,
  loading,
  error,
  emptyMessage = 'Записей пока нет.',
  deletingId,
  onRetry,
  onEdit,
  onDelete,
}: EntryListProps) {
  if (loading) {
    return <p role="status">Загружаем записи...</p>
  }

  if (error) {
    return (
      <div role="alert">
        <p>{error}</p>
        <button className="secondary-button" type="button" onClick={onRetry}>
          Повторить загрузку
        </button>
      </div>
    )
  }

  if (entries.length === 0) {
    return <p className="empty-message">{emptyMessage}</p>
  }

  return (
    <div className="saved-entries">
      {entries.map((entry) => (
        <EntryCard
          key={entry.id}
          entry={entry}
          track={tracks.find((track) => track.id === entry.trackId)}
          isDeleting={deletingId === entry.id}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

export default EntryList
