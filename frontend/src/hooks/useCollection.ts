import { useEffect, useRef, useState } from 'react'
import {
  addTrackToCollection,
  getCollection,
  removeTrackFromCollection,
} from '../api/collectionApi'
import type { CollectionItem } from '../types/collection'

export type CollectionState =
  | { status: 'loading' }
  | { status: 'success'; items: CollectionItem[] }
  | { status: 'error'; message: string }

export function useCollection(): {
  state: CollectionState
  actionError: string
  pendingTrackIds: number[]
  retry: () => void
  addTrack: (trackId: number) => Promise<void>
  removeTrack: (trackId: number) => Promise<void>
} {
  const [state, setState] = useState<CollectionState>({ status: 'loading' })
  const [actionError, setActionError] = useState('')
  const [pendingTrackIds, setPendingTrackIds] = useState<number[]>([])
  const pendingIdsRef = useRef(new Set<number>())
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true

    getCollection()
      .then((items) => {
        if (isActive) {
          setState({ status: 'success', items })
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Не удалось загрузить коллекцию.',
          })
        }
      })

    return () => {
      isActive = false
    }
  }, [reloadKey])

  function retry(): void {
    setActionError('')
    setState({ status: 'loading' })
    setReloadKey((key) => key + 1)
  }

  async function addTrack(trackId: number): Promise<void> {
    if (
      state.status !== 'success'
      || state.items.some((item) => item.trackId === trackId)
      || pendingIdsRef.current.has(trackId)
    ) {
      return
    }

    setActionError('')
    pendingIdsRef.current.add(trackId)
    setPendingTrackIds((ids) => [...ids, trackId])
    try {
      const item = await addTrackToCollection(trackId)
      setState((current) => current.status === 'success'
        ? { ...current, items: [...current.items, item] }
        : current)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Не удалось добавить трек.')
    } finally {
      pendingIdsRef.current.delete(trackId)
      setPendingTrackIds((ids) => ids.filter((id) => id !== trackId))
    }
  }

  async function removeTrack(trackId: number): Promise<void> {
    if (
      state.status !== 'success'
      || !state.items.some((item) => item.trackId === trackId)
      || pendingIdsRef.current.has(trackId)
    ) {
      return
    }

    setActionError('')
    pendingIdsRef.current.add(trackId)
    setPendingTrackIds((ids) => [...ids, trackId])
    try {
      await removeTrackFromCollection(trackId)
      setState((current) => current.status === 'success'
        ? { ...current, items: current.items.filter((item) => item.trackId !== trackId) }
        : current)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Не удалось удалить трек.')
    } finally {
      pendingIdsRef.current.delete(trackId)
      setPendingTrackIds((ids) => ids.filter((id) => id !== trackId))
    }
  }

  return { state, actionError, pendingTrackIds, retry, addTrack, removeTrack }
}
