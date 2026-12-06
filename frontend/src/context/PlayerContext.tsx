import {
  useCallback,
  useState,
  type ReactNode,
} from 'react'
import { PlayerContext } from './playerContextValue'
import type { PlayerState } from '../types/player'
import type { Track } from '../types/track'

interface PlayerProviderProps {
  children: ReactNode
}

export function PlayerProvider({ children }: PlayerProviderProps) {
  const [playerState, setPlayerState] = useState<PlayerState>({
    currentTrack: null,
    isOpen: false,
  })

  const openPlayer = useCallback((track: Track) => {
    setPlayerState({
      currentTrack: track,
      isOpen: true,
    })
  }, [])

  const closePlayer = useCallback(() => {
    setPlayerState({
      currentTrack: null,
      isOpen: false,
    })
  }, [])

  return (
    <PlayerContext.Provider
      value={{
        ...playerState,
        openPlayer,
        closePlayer,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}