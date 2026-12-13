import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getTrackById } from '../api/tracksApi'
import type { Track } from '../types/track'
import { usePlayer } from '../hooks/usePlayer'

interface TrackDetailsPageProps {
  tracks: Track[]
  collectionTrackIds: number[]
  isCollectionActionDisabled: boolean
  onToggleCollection: (trackId: number) => void
}

type TrackDetailsLoadState =
  | { status: 'loading' }
  | { status: 'success'; track: Track }
  | { status: 'error'; message: string }

function TrackDetailsPage({
  tracks,
  collectionTrackIds,
  isCollectionActionDisabled,
  onToggleCollection,
}: TrackDetailsPageProps) {
  const { id } = useParams()

  const trackId = Number(id)
  if (!id || !Number.isInteger(trackId) || trackId <= 0) {
    return (
      <header className="page-header track-page-header">
        <Link className="back-link" to="/">← Каталог треков</Link>
        <h1>Не удалось загрузить трек</h1>
        <p role="alert">Некорректный идентификатор трека.</p>
      </header>
    )
  }

  return (
    <TrackDetailsContent
      key={id}
      trackId={trackId}
      tracks={tracks}
      isInCollection={collectionTrackIds.includes(trackId)}
      isCollectionActionDisabled={isCollectionActionDisabled}
      onToggleCollection={onToggleCollection}
    />
  )
}

interface TrackDetailsContentProps {
  trackId: number
  tracks: Track[]
  isInCollection: boolean
  isCollectionActionDisabled: boolean
  onToggleCollection: (trackId: number) => void
}

function TrackDetailsContent({
  trackId,
  tracks,
  isInCollection,
  isCollectionActionDisabled,
  onToggleCollection,
}: TrackDetailsContentProps) {
  const { openPlayer, closePlayer } = usePlayer()
  const [trackState, setTrackState] = useState<TrackDetailsLoadState>({
    status: 'loading',
  })

  useEffect(() => {
    let isActive = true

    getTrackById(trackId)
      .then((loadedTrack) => {
        if (isActive) {
          setTrackState({ status: 'success', track: loadedTrack })
          if (loadedTrack.source === 'yandex' && loadedTrack.sourceUrl) {
            openPlayer(loadedTrack)
          } else {
            closePlayer()
          }
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          closePlayer()
          setTrackState({
            status: 'error',
            message: error instanceof Error
              ? error.message
              : 'Не удалось загрузить трек.',
          })
        }
      })

    return () => {
      isActive = false
    }
  }, [closePlayer, openPlayer, trackId])

  if (trackState.status === 'loading') {
    return <p role="status">Загружаем трек...</p>
  }

  if (trackState.status === 'error') {
    return (
      <>
        <header className="page-header track-page-header">
          <Link className="back-link" to="/">← Каталог треков</Link>
          <h1>Не удалось загрузить трек</h1>
          <p role="alert">{trackState.message}</p>
        </header>
      </>
    )
  }

  const track = trackState.track
  const trackIndex = tracks.findIndex((item) => item.id === track.id)

  return (
    <div className="track-detail-panel">
      <header className="page-header track-page-header">
        <Link className="back-link" to="/">← Каталог треков</Link>
        <h1>{track.title}</h1>
        <p className="track-page-artist">{track.artist}</p>
      </header>
      <section className="track-detail-content" aria-label="Информация о треке">
        <div className={`track-artwork cover-${track.id}`} role="img" aria-label={`Обложка ${track.album}`}>
          <img className="cover-image" src={track.cover} alt="" />
        </div>
        <div className="track-details">
          <p className="track-description">{track.description}</p>
          <dl className="track-facts">
            <div><dt>Альбом</dt><dd>{track.album}</dd></div>
            <div><dt>Дата релиза</dt><dd>{track.releaseDate}</dd></div>
            <div><dt>Жанры</dt><dd>{track.genre.join(', ')}</dd></div>
            <div><dt>Оценка</dt><dd>{track.rating} / 10</dd></div>
            <div><dt>Длительность</dt><dd>{track.duration}</dd></div>
          </dl>
          <div className="track-detail-actions">
            <Link className="primary-button" to={`/diary?trackId=${track.id}`}>
              Добавить запись в дневник
            </Link>
            <button
              className="secondary-button"
              type="button"
              disabled={isCollectionActionDisabled}
              aria-pressed={isInCollection}
              onClick={() => onToggleCollection(track.id)}
            >
              {isCollectionActionDisabled
                ? 'Сохраняем...'
                : isInCollection
                  ? 'Убрать из коллекции'
                  : 'Добавить в коллекцию'}
            </button>
          </div>
        </div>
        <nav className="track-navigation" aria-label="Переключение между треками">
          {trackIndex > 0 ? (
            <Link className="secondary-button" to={`/tracks/${tracks[trackIndex - 1].id}`}>
              ← Предыдущий трек
            </Link>
          ) : (
            <button className="secondary-button" type="button" disabled>
              ← Предыдущий трек
            </button>
          )}
          <span className="track-position">{trackIndex + 1} из {tracks.length}</span>
          {trackIndex < tracks.length - 1 ? (
            <Link className="primary-button" to={`/tracks/${tracks[trackIndex + 1].id}`}>
              Следующий трек →
            </Link>
          ) : (
            <button className="primary-button" type="button" disabled>
              Следующий трек →
            </button>
          )}
        </nav>
      </section>
    </div>
  )
}

export default TrackDetailsPage
