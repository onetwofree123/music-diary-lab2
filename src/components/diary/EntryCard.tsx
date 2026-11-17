import type { DiaryEntry } from '../../types/diary'

interface EntryCardProps {
  entry: DiaryEntry
  isDeleting: boolean
  onEdit: (entry: DiaryEntry) => void
  onDelete: (id: number) => void
}

function EntryCard({ entry, isDeleting, onEdit, onDelete }: EntryCardProps) {
  return (
    <article className="saved-entry">
      <div className="saved-entry-header">
        <strong>{entry.trackTitle} — {entry.artist}</strong>
        <span>{entry.emotion}</span>
      </div>
      <p className="saved-entry-meta">{entry.dateHeard} · Оценка: {entry.rating}</p>
      <p>{entry.notes}</p>
      {entry.memory?.description && (
        <p className="entry-memory-link">{entry.memory.description}</p>
      )}
      <div className="entry-actions">
        <button className="secondary-button" type="button" onClick={() => onEdit(entry)}>
          Редактировать
        </button>
        <button
          className="delete-button"
          type="button"
          disabled={isDeleting}
          onClick={() => onDelete(entry.id)}
        >
          {isDeleting ? 'Удаляем...' : 'Удалить'}
        </button>
      </div>
    </article>
  )
}

export default EntryCard
