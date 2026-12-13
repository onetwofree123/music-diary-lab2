import { useState } from 'react'
import SearchBar from '../components/SearchBar'
import TrackList from '../components/TrackList'
import type { CollectionState } from '../hooks/useCollection'
import type { Track } from '../types/track'
import { filterTracks } from '../utils/filterTracks'

interface CollectionPageProps {
  tracks: Track[]
  collection: CollectionState
  actionError: string
  pendingTrackIds: number[]
  onRetry: () => void
  onToggleTrack: (trackId: number) => void
}

function CollectionPage({
  tracks,
  collection,
  actionError,
  pendingTrackIds,
  onRetry,
  onToggleTrack,
}: CollectionPageProps) {
  const [query, setQuery] = useState('')

  if (collection.status === 'loading') {
    return <p role="status">Загружаем коллекцию...</p>
  }

  if (collection.status === 'error') {
    return (
      <>
        <header className="page-header"><h1>Моя коллекция</h1></header>
        <div role="alert">
          <p>{collection.message}</p>
          <button className="primary-button" type="button" onClick={onRetry}>
            Повторить загрузку
          </button>
        </div>
      </>
    )
  }

  const collectionTrackIds = collection.items.map((item) => item.trackId)
  const collectionTracks = tracks.filter((track) => collectionTrackIds.includes(track.id))
  const filteredTracks = filterTracks(collectionTracks, query)
  const missingTrackCount = collection.items.length - collectionTracks.length

  return (
    <>
      <header className="page-header"><h1>Моя коллекция</h1></header>
      <section className="content-block">
        <div className="toolbar">
          <SearchBar
            value={query}
            onSearchChange={setQuery}
            label="Поиск по коллекции"
            placeholder="Поиск по названию или исполнителю"
          />
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
        {missingTrackCount > 0 && (
          <p className="form-error" role="alert">
            В коллекции {missingTrackCount} трек(а), отсутствующих в каталоге.
          </p>
        )}
        <TrackList
          tracks={filteredTracks}
          collectionTrackIds={collectionTrackIds}
          pendingTrackIds={pendingTrackIds}
          onToggleCollection={onToggleTrack}
          emptyMessage={
            query.trim()
              ? 'По запросу треки не найдены.'
              : 'Коллекция пока пуста. Добавьте треки из каталога.'
          }
        />
      </section>
    </>
  )
}

export default CollectionPage
