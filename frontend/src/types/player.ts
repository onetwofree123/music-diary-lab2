import type { Track } from './track'

export interface PlayerState {
  currentTrack: Track | null
  isOpen: boolean
}

export interface PlayerContextValue extends PlayerState {
  openPlayer: (track: Track) => void
  closePlayer: () => void
}