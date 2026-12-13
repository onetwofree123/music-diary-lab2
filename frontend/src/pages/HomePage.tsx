import { useState } from 'react'
import { Link } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import TrackList from '../components/TrackList'
import type { Track } from '../types/track'
import { filterTracks } from '../utils/filterTracks'

interface HomePageProps {
  tracks: Track[]
  collectionTrackIds: number[]
  pendingTrackIds: number[]
  collectionActionsDisabled: boolean
  actionError: string
  onToggleCollection: (trackId: number) => void
}

function HomePage({
  tracks,
  collectionTrackIds,
  pendingTrackIds,
  collectionActionsDisabled,
  actionError,
  onToggleCollection,
}: HomePageProps) {
  const [query, setQuery] = useState('')
  const filteredTracks = filterTracks(tracks, query)

  return (
    <>
      <header className="page-header">
        <h1>История музыкальных впечатлений</h1>
      </header>
      <section className="content-block hero-block">
        <p className="lead">Личный музыкальный дневник</p>
        <p className="hero-text">
          Сохраняйте любимые треки, фиксируйте эмоции от прослушивания,
          записывайте воспоминания и анализируйте свои предпочтения.
        </p>
        <div className="hero-actions">
          <Link to="/collection" className="primary-button">Моя коллекция</Link>
          <Link to="/diary" className="secondary-button">Добавить запись</Link>
          <Link to="/tracks/add" className="secondary-button">Пополнить каталог</Link>
        </div>
      </section>
      <section className="catalog-section" aria-labelledby="catalog-heading">
        <h2 id="catalog-heading">Каталог треков</h2>
        <div className="toolbar">
          <SearchBar
            value={query}
            onSearchChange={setQuery}
            label="Поиск по каталогу"
            placeholder="Название трека, исполнитель или жанр"
          />
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
        <TrackList
          tracks={filteredTracks}
          collectionTrackIds={collectionTrackIds}
          pendingTrackIds={pendingTrackIds}
          collectionActionsDisabled={collectionActionsDisabled}
          onToggleCollection={onToggleCollection}
          emptyMessage={query.trim() ? 'Подходящие треки не найдены.' : 'Треки пока недоступны.'}
        />
      </section>
    </>
  )
}

export default HomePage
