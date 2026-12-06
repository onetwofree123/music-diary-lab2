import type { Track } from '../types/track'
import { Link } from 'react-router-dom'

interface TrackCardProps {
  track: Track
  isInCollection?: boolean
  isActionDisabled?: boolean
  onToggleCollection?: (trackId: number) => void
}

function TrackCard({
  track,
  isInCollection = false,
  isActionDisabled = false,
  onToggleCollection,
}: TrackCardProps) {
  return (
    <article className="track-card">
      <Link className="track-card-link" to={`/tracks/${track.id}`}>
        <div className="track-cover">
          <img className="cover-image" src={track.cover} alt={`Обложка альбома ${track.album}`} />
        </div>
        <div className="track-body">
          <span className="tag">{track.genre[0]}</span>
          <h3>{track.title}</h3>
          <p>{track.artist}</p>
          <div className="meta">
            <span>★ {track.rating}</span>
            <span>{track.duration}</span>
          </div>
        </div>
      </Link>
      {onToggleCollection && (
        <button
          className="track-card-action secondary-button"
          type="button"
          disabled={isActionDisabled}
          aria-pressed={isInCollection}
          onClick={() => onToggleCollection(track.id)}
        >
          {isActionDisabled
            ? 'Сохраняем...'
            : isInCollection
              ? 'Убрать из коллекции'
              : 'Добавить в коллекцию'}
        </button>
      )}
    </article>
  )
}

export default TrackCard