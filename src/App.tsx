import { Navigate, Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import TracksGate from './components/TracksGate'
import { useCollection } from './hooks/useCollection'
import { useDiaryEntries } from './hooks/useDiaryEntries'
import { useTracks } from './hooks/useTracks'
import CollectionPage from './pages/CollectionPage'
import DiaryPage from './pages/DiaryPage'
import HomePage from './pages/HomePage'
import MemoriesPage from './pages/MemoriesPage'
import ProfilePage from './pages/ProfilePage'
import StatsPage from './pages/StatsPage'
import TrackDetailsPage from './pages/TrackDetailsPage'
import GlobalPlayer from './components/player/GlobalPlayer'

function App() {
  const tracks = useTracks()
  const diary = useDiaryEntries()
  const collection = useCollection()
  const collectionItems = collection.state.status === 'success'
    ? collection.state.items
    : []
  const collectionTrackIds = collectionItems.map((item) => item.trackId)
  const collectionActionsDisabled = collection.state.status !== 'success'

  function toggleCollectionTrack(trackId: number): void {
    if (collectionTrackIds.includes(trackId)) {
      void collection.removeTrack(trackId)
    } else {
      void collection.addTrack(trackId)
    }
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <Routes>
          <Route
            path="/"
            element={
              <TracksGate state={tracks.state} onRetry={tracks.retry}>
                {(loadedTracks) => (
                  <HomePage
                    tracks={loadedTracks}
                    collectionTrackIds={collectionTrackIds}
                    pendingTrackIds={collection.pendingTrackIds}
                    collectionActionsDisabled={collectionActionsDisabled}
                    actionError={
                      collection.actionError
                      || (collection.state.status === 'error' ? collection.state.message : '')
                    }
                    onToggleCollection={toggleCollectionTrack}
                  />
                )}
              </TracksGate>
            }
          />
          <Route path="/tracks" element={<Navigate to="/" replace />} />
          <Route
            path="/collection"
            element={
              <TracksGate state={tracks.state} onRetry={tracks.retry}>
                {(loadedTracks) => (
                  <CollectionPage
                    tracks={loadedTracks}
                    collection={collection.state}
                    actionError={collection.actionError}
                    pendingTrackIds={collection.pendingTrackIds}
                    onRetry={collection.retry}
                    onToggleTrack={toggleCollectionTrack}
                  />
                )}
              </TracksGate>
            }
          />
          <Route
            path="/tracks/:id"
            element={
              <TracksGate state={tracks.state} onRetry={tracks.retry}>
                {(loadedTracks) => (
                  <TrackDetailsPage
                    tracks={loadedTracks}
                    collectionTrackIds={collectionTrackIds}
                    isCollectionActionDisabled={collectionActionsDisabled}
                    onToggleCollection={toggleCollectionTrack}
                  />
                )}
              </TracksGate>
            }
          />
          <Route
            path="/diary"
            element={
              <DiaryPage
                tracks={tracks.state.status === 'success' ? tracks.state.tracks : []}
                entries={diary.entries}
                entriesLoading={diary.state.status === 'loading'}
                entriesError={diary.state.status === 'error' ? diary.state.message : ''}
                onRetryEntries={diary.retry}
                onSaveEntry={diary.save}
                onDeleteEntry={diary.remove}
              />
            }
          />
          <Route
            path="/memories"
            element={
              diary.state.status === 'loading' ? (
                <p role="status">Загружаем записи дневника...</p>
              ) : diary.state.status === 'error' ? (
                <div role="alert">
                  <p>{diary.state.message}</p>
                  <button className="primary-button" type="button" onClick={diary.retry}>
                    Повторить загрузку
                  </button>
                </div>
              ) : (
                <MemoriesPage
                  entries={diary.entries}
                  tracks={tracks.state.status === 'success' ? tracks.state.tracks : []}
                />
              )
            }
          />
          <Route
            path="/stats"
            element={
              diary.state.status === 'loading' ? (
                <p role="status">Загружаем статистику...</p>
              ) : diary.state.status === 'error' ? (
                <div role="alert">
                  <p>{diary.state.message}</p>
                  <button className="primary-button" type="button" onClick={diary.retry}>
                    Повторить загрузку
                  </button>
                </div>
              ) : (
                <StatsPage entries={diary.entries} />
              )
            }
          />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<p className="empty-message">Страница не найдена.</p>} />
        </Routes>
      </main>
      <GlobalPlayer />
    </div>
  )
}

export default App
