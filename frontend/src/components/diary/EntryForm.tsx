import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { DiaryEntry } from '../../types/diary'
import type { Track } from '../../types/track'
import { readImage } from '../../utils/readImage'

interface EntryFormProps {
  tracks: Track[]
  initialTrackId?: number
  editingEntry: DiaryEntry | null
  onSave: (entry: DiaryEntry) => Promise<void>
  onSaved: () => void
  onCancelEdit: () => void
}

interface EntryFormValues {
  trackId: string
  dateHeard: string
  rating: string
  emotion: string
  notes: string
  memoryPlace: string
  memoryDescription: string
}

function getTodayDate(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function createEmptyValues(
  tracks: Track[],
  initialTrackId?: number,
): EntryFormValues {
  const selectedTrackExists = tracks.some((track) => track.id === initialTrackId)

  return {
    trackId: selectedTrackExists ? String(initialTrackId) : '',
    dateHeard: getTodayDate(),
    rating: '',
    emotion: '',
    notes: '',
    memoryPlace: '',
    memoryDescription: '',
  }
}

function entryToValues(entry: DiaryEntry): EntryFormValues {
  return {
    trackId: String(entry.trackId),
    dateHeard: entry.dateHeard,
    rating: String(entry.rating),
    emotion: entry.emotion,
    notes: entry.notes,
    memoryPlace: entry.memory?.place ?? '',
    memoryDescription: entry.memory?.description ?? '',
  }
}

function EntryForm({
  tracks,
  initialTrackId,
  editingEntry,
  onSave,
  onSaved,
  onCancelEdit,
}: EntryFormProps) {
  const [values, setValues] = useState<EntryFormValues>(
    editingEntry
      ? entryToValues(editingEntry)
      : createEmptyValues(tracks, initialTrackId),
  )
  const [photo, setPhoto] = useState<string | undefined>(editingEntry?.memory?.photo)
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function updateField(field: keyof EntryFormValues, value: string): void {
    setValues((currentValues) => ({ ...currentValues, [field]: value }))
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setPhoto(await readImage(file))
      setFormError('')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось прочитать изображение.')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const rating = Number(values.rating)
    const selectedTrackId = values.trackId || (
      initialTrackId !== undefined && tracks.some((track) => track.id === initialTrackId)
        ? String(initialTrackId)
        : ''
    )
    const selectedTrack = tracks.find(
      (track) => track.id === Number(selectedTrackId),
    )

    if (
      !selectedTrack
      || !values.dateHeard
      || !values.emotion
      || !values.notes.trim()
    ) {
      setFormError('Выберите трек и заполните все обязательные поля.')
      return
    }

    if (!Number.isFinite(rating) || rating < 1 || rating > 10) {
      setFormError('Оценка должна быть числом от 1 до 10.')
      return
    }

    const hasMemory = Boolean(values.memoryPlace.trim() || values.memoryDescription.trim() || photo)
    const entry: DiaryEntry = {
      id: editingEntry?.id ?? Date.now(),
      trackId: selectedTrack.id,
      dateHeard: values.dateHeard,
      rating,
      emotion: values.emotion,
      notes: values.notes.trim(),
      ...(hasMemory && {
        memory: {
          place: values.memoryPlace.trim(),
          description: values.memoryDescription.trim(),
          ...(photo && { photo }),
        },
      }),
    }

    setIsSaving(true)
    try {
      await onSave(entry)
      onSaved()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось сохранить запись.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="diary-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-field full-width">
          <label htmlFor="track-id">Трек</label>
          <select
            id="track-id"
            required
            disabled={tracks.length === 0}
            value={values.trackId || (
              initialTrackId !== undefined && tracks.some((track) => track.id === initialTrackId)
                ? String(initialTrackId)
                : ''
            )}
            onChange={(event) => updateField('trackId', event.target.value)}
          >
            <option value="">Выберите трек</option>
            {tracks.map((track) => (
              <option key={track.id} value={track.id}>
                {track.title} — {track.artist}
              </option>
            ))}
          </select>
          {tracks.length === 0 && (
            <p role="status">Список треков пока недоступен.</p>
          )}
        </div>
        <div className="form-field">
          <label htmlFor="date-heard">Дата знакомства</label>
          <input
            id="date-heard"
            type="date"
            required
            value={values.dateHeard}
            onChange={(event) => updateField('dateHeard', event.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="rating">Оценка</label>
          <input
            id="rating"
            type="number"
            min="1"
            max="10"
            step="0.1"
            required
            value={values.rating}
            placeholder="9.4"
            onChange={(event) => updateField('rating', event.target.value)}
          />
        </div>
        <div className="form-field full-width">
          <label htmlFor="emotion">Эмоциональный тег</label>
          <select
            id="emotion"
            required
            value={values.emotion}
            onChange={(event) => updateField('emotion', event.target.value)}
          >
            <option value="">Выберите тег</option>
            <option value="вдохновение">Вдохновение</option>
            <option value="настроение">Настроение</option>
            <option value="ностальгия">Ностальгия</option>
            <option value="расслабление">Расслабление</option>
          </select>
        </div>
        <div className="form-field full-width">
          <label htmlFor="notes">Впечатления</label>
          <textarea
            id="notes"
            rows={6}
            required
            value={values.notes}
            placeholder="Опишите, что вы почувствовали..."
            onChange={(event) => updateField('notes', event.target.value)}
          />
        </div>
        <fieldset className="memory-fields form-field full-width">
          <legend>Воспоминание (необязательно)</legend>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="memory-place">Место или событие</label>
              <input
                id="memory-place"
                type="text"
                value={values.memoryPlace}
                placeholder="Например: поездка в Аршан"
                onChange={(event) => updateField('memoryPlace', event.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="memory-photo">Фотография</label>
              <input
                id="memory-photo"
                type="file"
                accept="image/*"
                onChange={(event) => void handlePhotoChange(event)}
              />
              <small className="field-hint">
                Максимум 2 МБ; фото уменьшается до 1200 пикселей, а GIF сохраняет анимацию.
              </small>
              {photo && (
                <>
                  <img className="memory-photo-preview" src={photo} alt="Предпросмотр воспоминания" />
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => {
                      setPhoto(undefined)
                      setFormError('')
                    }}
                  >
                    Убрать фото
                  </button>
                </>
              )}
            </div>
            <div className="form-field full-width">
              <label htmlFor="memory-description">Описание воспоминания</label>
              <textarea
                id="memory-description"
                rows={4}
                value={values.memoryDescription}
                placeholder="Опишите событие и связь с треком..."
                onChange={(event) => updateField('memoryDescription', event.target.value)}
              />
            </div>
          </div>
        </fieldset>
      </div>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <div className="form-actions">
        <button
          type="submit"
          className="primary-button"
          disabled={isSaving || tracks.length === 0}
        >
          {isSaving ? 'Сохраняем...' : editingEntry ? 'Сохранить изменения' : 'Сохранить запись'}
        </button>
        {editingEntry && (
          <button type="button" className="secondary-button" onClick={onCancelEdit}>
            Отменить редактирование
          </button>
        )}
      </div>
    </form>
  )
}

export default EntryForm
