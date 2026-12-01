import type { DiaryEntry } from '../types/diary'

interface StatsPageProps {
  entries: DiaryEntry[]
}

interface MonthlyCount {
  month: string
  count: number
}

function StatsPage({ entries }: StatsPageProps) {
  const ratingCounts = Array.from({ length: 10 }, (_, index) => ({
    rating: index + 1,
    count: 0,
  }))
  const monthlyCounts = new Map<string, number>()

  entries.forEach((entry) => {
    const rating = Math.min(10, Math.max(1, Math.round(entry.rating)))
    ratingCounts[rating - 1].count += 1

    const month = entry.dateHeard.slice(0, 7)
    monthlyCounts.set(month, (monthlyCounts.get(month) ?? 0) + 1)
  })

  const monthlyEntries: MonthlyCount[] = [...monthlyCounts.entries()]
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([month, count]) => ({ month, count }))
  const maxRatingCount = Math.max(1, ...ratingCounts.map((item) => item.count))
  const maxMonthlyCount = Math.max(1, ...monthlyEntries.map((item) => item.count))
  const averageRating = entries.length
    ? (entries.reduce((total, entry) => total + entry.rating, 0) / entries.length).toFixed(1)
    : '—'
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const currentMonthCount = monthlyCounts.get(currentMonth) ?? 0
  const chartWidth = Math.max(640, monthlyEntries.length * 72)
  const chartHeight = 280
  const chartLeft = 36
  const chartRight = 20
  const chartTop = 20
  const chartBottom = 72
  const plotWidth = chartWidth - chartLeft - chartRight
  const plotHeight = chartHeight - chartTop - chartBottom
  const monthlyPoints = monthlyEntries.map((item, index) => {
    const x = monthlyEntries.length === 1
      ? chartLeft + plotWidth / 2
      : chartLeft + (index / (monthlyEntries.length - 1)) * plotWidth
    const y = chartTop + plotHeight - (item.count / maxMonthlyCount) * plotHeight
    return { ...item, x, y }
  })

  return (
    <>
      <header className="page-header">
        <h1>Статистика дневника</h1>
      </header>
      <section className="content-block">
        <div className="stats-summary">
          <article className="summary-card"><h3>Записей в дневнике</h3><p>{entries.length}</p></article>
          <article className="summary-card"><h3>Средняя оценка записей</h3><p>{averageRating}</p></article>
          <article className="summary-card"><h3>Записей в этом месяце</h3><p>{currentMonthCount}</p></article>
        </div>

        <section className="stats-chart-section" aria-labelledby="rating-chart-title">
          <h2 id="rating-chart-title">Распределение оценок</h2>
          {entries.length === 0 ? (
            <p className="empty-message">Добавьте записи, чтобы увидеть распределение оценок.</p>
          ) : (
            <div className="rating-chart" role="img" aria-label="Количество записей для каждой оценки от 1 до 10">
              {ratingCounts.map(({ rating, count }) => (
                <div className="rating-chart-row" key={rating}>
                  <span>{rating}</span>
                  <div className="rating-chart-track">
                    <div
                      className="rating-chart-bar"
                      style={{ width: `${(count / maxRatingCount) * 100}%` }}
                    />
                  </div>
                  <span>{count}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="stats-chart-section" aria-labelledby="monthly-chart-title">
          <h2 id="monthly-chart-title">Записи по месяцам</h2>
          {monthlyEntries.length === 0 ? (
            <p className="empty-message">Добавьте записи, чтобы увидеть динамику по месяцам.</p>
          ) : (
            <>
              <div className="monthly-chart-scroll">
                <svg
                  className="monthly-chart"
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  role="img"
                  aria-labelledby="monthly-svg-title monthly-svg-description"
                  style={{ minWidth: `${chartWidth}px` }}
                >
                  <title id="monthly-svg-title">Количество записей по месяцам</title>
                  <desc id="monthly-svg-description">
                    Линейный график записей дневника по месяцам.
                  </desc>
                  <line
                    x1={chartLeft}
                    y1={chartTop + plotHeight}
                    x2={chartWidth - chartRight}
                    y2={chartTop + plotHeight}
                    className="monthly-chart-axis"
                  />
                  {monthlyPoints.length > 1 && (
                    <polyline
                      points={monthlyPoints.map((point) => `${point.x},${point.y}`).join(' ')}
                      className="monthly-chart-line"
                    />
                  )}
                  {monthlyPoints.map((point) => (
                    <g key={point.month}>
                      <circle cx={point.x} cy={point.y} r="5" className="monthly-chart-point" />
                      <text
                        x={point.x}
                        y={point.y - 10}
                        textAnchor="middle"
                        className="monthly-chart-count"
                      >
                        {point.count}
                      </text>
                      <text
                        x={point.x}
                        y={chartHeight - 20}
                        textAnchor="end"
                        transform={`rotate(-35 ${point.x} ${chartHeight - 20})`}
                        className="monthly-chart-label"
                      >
                        {point.month}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <ul className="monthly-count-list">
                {monthlyEntries.map(({ month, count }) => (
                  <li key={month}>{month}: {count}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      </section>
    </>
  )
}

export default StatsPage
