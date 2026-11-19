import { usePlayer } from '../../hooks/usePlayer'
import YandexEmbed from './YandexEmbed'

function GlobalPlayer() {
  const { currentTrack, isOpen, closePlayer } = usePlayer()

  if (
    !isOpen
    || !currentTrack
    || currentTrack.source !== 'yandex'
    || !currentTrack.sourceUrl
  ) {
    return null
  }

  return (
    <aside className="global-player" aria-label="Глобальный плеер">
      <div className="global-player-header">
        <div>
          <strong>{currentTrack.title}</strong>
          <span>{currentTrack.artist}</span>
        </div>
        <button
          className="secondary-button"
          type="button"
          onClick={closePlayer}
        >
          Закрыть
        </button>
      </div>
      <YandexEmbed src={currentTrack.sourceUrl} />
    </aside>
  )
}

export default GlobalPlayer
