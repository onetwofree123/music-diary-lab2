import type { Track } from '../types/track'

export function filterTracks(tracks: Track[], query: string): Track[] {
  const normalizedQuery = query.trim().toLowerCase()

  return tracks.filter((track) =>
    [track.title, track.artist, ...track.genre]
      .join(' ')
      .toLowerCase()
      .includes(normalizedQuery),
  )
}
