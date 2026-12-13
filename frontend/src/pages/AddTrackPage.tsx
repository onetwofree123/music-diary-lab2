import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createTrack, resolveYandexTrack, type TrackDraft } from '../api/tracksApi'

function AddTrackPage({ onAdded }: { onAdded: () => void }) {
  const navigate = useNavigate()
  const [url, setUrl] = useState('')
  const [draft, setDraft] = useState<TrackDraft | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function resolve(): Promise<void> {
    setBusy(true)
    setError('')
    try {
      setDraft(await resolveYandexTrack(url.trim()))
    } catch (reason) {
      let host = ''
      try { host = new URL(url).hostname.toLowerCase() } catch { /* Invalid links stay manual only. */ }
      if (!['music.yandex.ru', 'music.yandex.com', 'music.yandex.kz'].includes(host)) {
        setDraft(null)
        setError(reason instanceof Error ? reason.message : 'Вставьте корректную ссылку Яндекс Музыки.')
        setBusy(false)
        return
      }
      const trackId = url.match(/\/track\/(\d+)/)?.[1] ?? ''
      const albumId = url.match(/\/album\/(\d+)/)?.[1] ?? ''
      setDraft({
        title: '', artist: '', album: '', genre: ['Музыка'], cover: '/assets/images/whispers-in-the-dark.jpg',
        duration: '', releaseDate: '', description: '', rating: 0, source: trackId && albumId ? 'yandex' : 'local',
        ...(trackId && albumId ? {
          sourceUrl: `https://music.yandex.ru/iframe/#track/${trackId}/album/${albumId}`,
          yandexTrackId: trackId,
          yandexAlbumId: albumId,
        } : {}),
      })
      setError(reason instanceof Error ? reason.message : 'Не удалось прочитать ссылку.')
    } finally {
      setBusy(false)
    }
  }

  function update<K extends keyof TrackDraft>(key: K, value: TrackDraft[K]): void {
    setDraft((current) => current ? { ...current, [key]: value } : current)
  }

  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!draft) return
    setBusy(true)
    setError('')
    try {
      await createTrack(draft)
      onAdded()
      navigate('/')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось сохранить трек.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="page-header track-page-header">
        <Link className="back-link" to="/">← Каталог треков</Link>
        <h1>Пополнить каталог</h1>
      </header>
      <section className="content-block">
        <div className="form-field">
          <label htmlFor="yandex-link">Ссылка на трек</label>
          <input id="yandex-link" type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://music.yandex.ru/album/.../track/..." />
        </div>
        <div className="hero-actions">
          <button className="primary-button" type="button" disabled={busy || !url.trim()} onClick={() => void resolve()}>
            {busy ? 'Загружаем…' : 'Распознать трек'}
          </button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
      {draft && (
        <form className="content-block form-grid" onSubmit={(event) => void save(event)}>
          <h2 className="form-field full-width">Проверьте данные трека</h2>
          <Field label="Название" value={draft.title} onChange={(value) => update('title', value)} required />
          <Field label="Исполнитель" value={draft.artist} onChange={(value) => update('artist', value)} required />
          <Field label="Альбом" value={draft.album} onChange={(value) => update('album', value)} required />
          <Field label="Жанры (через запятую)" value={draft.genre.join(', ')} onChange={(value) => update('genre', value.split(',').map((item) => item.trim()).filter(Boolean))} required />
          <Field label="Длительность" value={draft.duration} onChange={(value) => update('duration', value)} required />
          <Field label="Дата релиза" type="date" value={draft.releaseDate} onChange={(value) => update('releaseDate', value)} required />
          <Field label="Обложка (URL)" value={draft.cover} onChange={(value) => update('cover', value)} required />
          <Field label="Ваша оценка (0–10)" type="number" value={String(draft.rating)} onChange={(value) => update('rating', Number(value))} />
          <div className="form-field full-width">
            <label htmlFor="track-description">Описание</label>
            <textarea id="track-description" value={draft.description} onChange={(event) => update('description', event.target.value)} required />
          </div>
          <div className="form-field full-width hero-actions">
            <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Сохраняем…' : 'Добавить в каталог'}</button>
          </div>
        </form>
      )}
    </>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = true,
  disabled = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  required?: boolean
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} disabled={disabled} min={type === 'number' ? 0 : undefined} max={type === 'number' ? 10 : undefined} />
    </div>
  )
}

export default AddTrackPage
