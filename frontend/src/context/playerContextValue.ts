import { createContext } from 'react'
import type { PlayerContextValue } from '../types/player'

export const PlayerContext = createContext<
  PlayerContextValue | undefined
>(undefined)
