import type { ReactNode } from 'react'
import type { TracksState } from '../hooks/useTracks'
import type { Track } from '../types/track'

interface TracksGateProps {
  state: TracksState
  onRetry: () => void
  children: (tracks: Track[]) => ReactNode
}

function TracksGate({ state, onRetry, children }: TracksGateProps) {
  if (state.status === 'loading') {
    return <p role="status">Загружаем данные треков...</p>
  }

  if (state.status === 'error') {
    return (
      <div role="alert">
        <p>{state.message}</p>
        <button className="primary-button" type="button" onClick={onRetry}>
          Повторить загрузку
        </button>
      </div>
    )
  }

  return <>{children(state.tracks)}</>
}

export default TracksGate
