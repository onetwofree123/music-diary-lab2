import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { getProfile, updateProfile } from '../api/profileApi'
import { useAuth } from '../context/useAuth'
import type { Profile } from '../types/profile'

function ProfilePage() {
  const { updateUser } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true

    getProfile()
      .then((loadedProfile) => {
        if (isActive) {
          setProfile(loadedProfile)
          setError('')
        }
      })
      .catch((loadError: unknown) => {
        if (isActive) {
          setError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить профиль.')
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [reloadKey])

  function retry(): void {
    setLoading(true)
    setProfile(null)
    setError('')
    setReloadKey((key) => key + 1)
  }

  function updateField(field: 'name' | 'email' | 'bio', value: string): void {
    setProfile((currentProfile) => currentProfile
      ? { ...currentProfile, [field]: value }
      : currentProfile)
    setSaved(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!profile) {
      return
    }

    setSaving(true)
    setSaved(false)
    setError('')
    try {
      const savedProfile = await updateProfile(profile)
      setProfile(savedProfile)
      updateUser(savedProfile)
      setSaved(true)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Не удалось сохранить профиль.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p role="status">Загружаем профиль...</p>
  }

  if (!profile) {
    return (
      <div role="alert">
        <p>{error || 'Профиль недоступен.'}</p>
        <button className="primary-button" type="button" onClick={retry}>
          Повторить загрузку
        </button>
      </div>
    )
  }

  return (
    <>
      <header className="page-header">
        <h1>Профиль</h1>
      </header>
      <section className="content-block">
        <div className="profile-card">
          <div className="avatar">{profile.name.trim().charAt(0).toUpperCase() || 'A'}</div>
          <div className="profile-meta">
            <h2>{profile.name || 'Пользователь'}</h2>
            <p>{profile.email}</p>
          </div>
        </div>
        <form className="profile-form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="profile-name">Имя</label>
              <input
                id="profile-name"
                type="text"
                required
                value={profile.name}
                onChange={(event) => updateField('name', event.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="profile-email">Email</label>
              <input
                id="profile-email"
                type="email"
                required
                value={profile.email}
                onChange={(event) => updateField('email', event.target.value)}
              />
            </div>
            <div className="form-field full-width">
              <label htmlFor="profile-bio">О себе</label>
              <textarea
                id="profile-bio"
                rows={5}
                value={profile.bio}
                onChange={(event) => updateField('bio', event.target.value)}
              />
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? 'Сохраняем...' : 'Сохранить'}
            </button>
            {saved && <p role="status">Изменения сохранены.</p>}
          </div>
        </form>
      </section>
    </>
  )
}

export default ProfilePage
