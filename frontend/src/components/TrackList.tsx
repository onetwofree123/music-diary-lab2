import type { Track } from '../types/track'
import TrackCard from './TrackCard'

interface TrackListProps {
  tracks: Track[]
  collectionTrackIds?: number[]
  pendingTrackIds?: number[]
  collectionActionsDisabled?: boolean
  onToggleCollection?: (trackId: number) => void
  emptyMessage?: string
}

function TrackList({
  tracks,
  collectionTrackIds = [],
  pendingTrackIds = [],
  collectionActionsDisabled = false,
  onToggleCollection,
  emptyMessage = 'Треки не найдены.',
}: TrackListProps) {
  if (tracks.length === 0) {
    return <p className="empty-message">{emptyMessage}</p>
  }

  return (
    <div className="cards-grid">
      {tracks.map((track) => (
        <TrackCard
          key={track.id}
          track={track}
          isInCollection={collectionTrackIds.includes(track.id)}
          isActionDisabled={collectionActionsDisabled || pendingTrackIds.includes(track.id)}
          onToggleCollection={onToggleCollection}
        />
      ))}
    </div>
  )
}

export default TrackList