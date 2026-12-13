import { Link } from 'react-router-dom'
import type { DiaryEntry } from '../types/diary'
import type { Track } from '../types/track'

interface MemoriesPageProps {
  entries: DiaryEntry[]
  tracks: Track[]
}

function MemoriesPage({ entries, tracks }: MemoriesPageProps) {
  const memoriesByYear = new Map<number, DiaryEntry[]>()
  entries
    .filter((entry) => entry.memory)
    .sort((first, second) => second.dateHeard.localeCompare(first.dateHeard))
    .forEach((entry) => {
      const year = Number(entry.dateHeard.slice(0, 4))
      memoriesByYear.set(year, [...(memoriesByYear.get(year) ?? []), entry])
    })

  const years = [...memoriesByYear.keys()].sort((first, second) => second - first)

  return (
    <>
      <header className="page-header">
        <h1>Воспоминания</h1>
      </header>
      <section className="content-block">
        {years.length === 0 ? (
          <p className="empty-message">Воспоминаний пока нет. Добавьте их к записям в дневнике.</p>
        ) : (
          <div className="memory-timeline" aria-live="polite">
            {years.map((year) => (
              <section className="timeline-year" key={year} aria-labelledby={`year-${year}`}>
                <h2 className="timeline-year-heading" id={`year-${year}`}>{year}</h2>
                <div className="timeline-items">
                  {memoriesByYear.get(year)?.map((entry) => {
                    const track = tracks.find((item) => item.id === entry.trackId)
                    const trackLabel = track
                      ? `${track.title} — ${track.artist}`
                      : `Трек ${entry.trackId}`

                    return (
                      <article className="memory-timeline-item" key={entry.id}>
                        <time className="memory-date" dateTime={entry.dateHeard}>
                          {entry.dateHeard}
                        </time>
                        <div className="memory-card">
                          {entry.memory?.photo && (
                            <div className="memory-cover">
                              <img
                                className="memory-photo"
                                src={entry.memory.photo}
                                alt={entry.memory.place || `Воспоминание о ${trackLabel}`}
                              />
                            </div>
                          )}
                          <div className="memory-body">
                            <h3>{entry.memory?.place || trackLabel}</h3>
                            <p className="memory-track">{trackLabel}</p>
                            {entry.memory?.description && <p>{entry.memory.description}</p>}
                            <div className="memory-links">
                              <Link to={`/diary#entry-${entry.id}`}>Открыть запись</Link>
                              {track && <Link to={`/tracks/${track.id}`}>Открыть трек</Link>}
                            </div>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

export default MemoriesPage
