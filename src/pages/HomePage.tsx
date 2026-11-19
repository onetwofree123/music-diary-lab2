import { useState } from 'react'
import { Link } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import TrackList from '../components/TrackList'
import type { Track } from '../types/track'
import { filterTracks } from '../utils/filterTracks'

interface HomePageProps {
  tracks: Track[]
}

function HomePage({ tracks }: HomePageProps) {
  const [query, setQuery] = useState('')
  const results = filterTracks(tracks, query)
  const popularTracks = [...tracks]
  .filter((track) => track.isFeatured)
  .sort(
    (first, second) =>
      (first.featuredOrder ?? Number.MAX_SAFE_INTEGER)
      - (second.featuredOrder ?? Number.MAX_SAFE_INTEGER),
  )
  .slice(0, 3)

  return (
    <>
      <header className="page-header">
        <h1>История музыкальных впечатлений</h1>
      </header>
      <section className="content-block hero-block">
        <SearchBar
          value={query}
          onSearchChange={setQuery}
          label="Найти трек"
          placeholder="Название трека, исполнитель или жанр"
        />
        {query.trim() && (
          <div className="search-results" aria-live="polite">
            {results.length === 0 ? (
              <p className="empty-message">Подходящие треки не найдены.</p>
            ) : (
              results.slice(0, 5).map((track) => (
                <Link className="result-item" key={track.id} to={`/tracks/${track.id}`}>
                  <h3>{track.title}</h3>
                  <p>{track.artist} · {track.genre.join(', ')}</p>
                </Link>
              ))
            )}
          </div>
        )}
        <p className="lead">Личный музыкальный дневник</p>
        <p className="hero-text">
          Сохраняйте любимые треки, фиксируйте эмоции от прослушивания,
          записывайте воспоминания и анализируйте свои предпочтения.
        </p>
        <div className="hero-actions">
          <Link to="/tracks" className="primary-button">Смотреть коллекцию</Link>
          <Link to="/diary" className="secondary-button">Добавить запись</Link>
        </div>
      </section>
      <section className="popular-section" aria-labelledby="popular-heading">
        <h2 id="popular-heading">Популярные треки</h2>
        <TrackList tracks={popularTracks} />
      </section>
    </>
  )
}

export default HomePage
