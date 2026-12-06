import type { DiaryEntry } from '../../types/diary'
import type { Track } from '../../types/track'
import { Link } from 'react-router-dom'

interface EntryCardProps {
  entry: DiaryEntry
  track?: Track
  isDeleting: boolean
  onEdit: (entry: DiaryEntry) => void
  onDelete: (id: number) => void
}

function EntryCard({ entry, track, isDeleting, onEdit, onDelete }: EntryCardProps) {
  return (
    <article className="saved-entry" id={`entry-${entry.id}`}>
      <div className="saved-entry-header">
        <strong>
          {track ? (
            <Link to={`/tracks/${track.id}`}>{track.title} — {track.artist}</Link>
          ) : (
            `Трек ${entry.trackId}`
          )}
        </strong>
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
