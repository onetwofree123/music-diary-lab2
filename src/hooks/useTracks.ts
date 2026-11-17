import { useEffect, useState } from 'react'
import { getTracks } from '../api/tracksApi'
import type { Track } from '../types/track'

export type TracksState =
  | { status: 'loading' }
  | { status: 'success'; tracks: Track[] }
  | { status: 'error'; message: string }

export function useTracks(): { state: TracksState; retry: () => void } {
  const [state, setState] = useState<TracksState>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true

    getTracks()
      .then((tracks) => {
        if (isActive) {
          setState({ status: 'success', tracks })
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Не удалось загрузить треки.',
          })
        }
      })

    return () => {
      isActive = false
    }
  }, [reloadKey])

  function retry(): void {
    setState({ status: 'loading' })
    setReloadKey((key) => key + 1)
  }

  return { state, retry }
}
