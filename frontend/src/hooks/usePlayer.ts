import { useContext } from 'react'
import { PlayerContext } from '../context/playerContextValue'

export function usePlayer() {
  const context = useContext(PlayerContext)

  if (!context) {
    throw new Error(
      'usePlayer должен использоваться внутри PlayerProvider',
    )
  }

  return context
}