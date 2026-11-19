import { Route, Routes, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import TracksGate from './components/TracksGate'
import { useDiaryEntries } from './hooks/useDiaryEntries'
import { useTracks } from './hooks/useTracks'
import DiaryPage from './pages/DiaryPage'
import HomePage from './pages/HomePage'
import MemoriesPage from './pages/MemoriesPage'
import ProfilePage from './pages/ProfilePage'
import StatsPage from './pages/StatsPage'
import TrackDetailsPage from './pages/TrackDetailsPage'
import TracksPage from './pages/TracksPage'
import GlobalPlayer from './components/player/GlobalPlayer'

function App() {
  const tracks = useTracks()
  const diary = useDiaryEntries()

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <Routes>
          <Route
            path="/"
            element={
              <TracksGate state={tracks.state} onRetry={tracks.retry}>
                {(loadedTracks) => <HomePage tracks={loadedTracks} />}
              </TracksGate>
            }
          />
          <Route
            path="/tracks"
            element={
              <TracksGate state={tracks.state} onRetry={tracks.retry}>
                {(loadedTracks) => <TracksPage tracks={loadedTracks} />}
              </TracksGate>
            }
          />
          <Route path="/collection" element={<Navigate to="/tracks" replace />} />
          <Route
            path="/tracks/:id"
            element={
              <TracksGate state={tracks.state} onRetry={tracks.retry}>
                {(loadedTracks) => <TrackDetailsPage tracks={loadedTracks} />}
              </TracksGate>
            }
          />
          <Route
            path="/diary"
            element={
              <DiaryPage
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
                <MemoriesPage entries={diary.entries} />
              )
            }
          />
          <Route
            path="/stats"
            element={
              <TracksGate state={tracks.state} onRetry={tracks.retry}>
                {(loadedTracks) => diary.state.status === 'loading' ? (
                  <p role="status">Загружаем статистику...</p>
                ) : diary.state.status === 'error' ? (
                  <div role="alert">
                    <p>{diary.state.message}</p>
                    <button className="primary-button" type="button" onClick={diary.retry}>
                      Повторить загрузку
                    </button>
                  </div>
                ) : (
                  <StatsPage tracks={loadedTracks} entries={diary.entries} />
                )}
              </TracksGate>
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
