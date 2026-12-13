import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/useAuth'

function AuthPage() {
  const { login, register, sessionError } = useAuth()
  const [isRegistering, setIsRegistering] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (isRegistering) {
        await register(name, email, password)
      } else {
        await login(email, password)
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Не удалось выполнить запрос.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="logo auth-logo">
          <span className="logo-mark" aria-hidden="true">♪</span>
          <span className="logo-text">Music Diary</span>
        </div>
        <h1 id="auth-heading">{isRegistering ? 'Создать аккаунт' : 'Войти в аккаунт'}</h1>
        <p className="auth-description">
          Войдите, чтобы открыть свой музыкальный дневник и коллекцию.
        </p>
        <form className="form-grid auth-form" onSubmit={(event) => void handleSubmit(event)}>
          {isRegistering && (
            <div className="form-field full-width">
              <label htmlFor="auth-name">Имя</label>
              <input
                id="auth-name"
                autoComplete="name"
                maxLength={80}
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
          )}
          <div className="form-field full-width">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="form-field full-width">
            <label htmlFor="auth-password">Пароль</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              minLength={8}
              maxLength={128}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {isRegistering && <small className="field-hint">Минимум 8 символов.</small>}
          </div>
          {(error || sessionError) && (
            <p className="form-error full-width" role="alert">{error || sessionError}</p>
          )}
          <div className="form-actions full-width">
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Подождите...'
                : isRegistering
                  ? 'Зарегистрироваться'
                  : 'Войти'}
            </button>
            <button
              className="auth-switch"
              type="button"
              onClick={() => {
                setIsRegistering((current) => !current)
                setError('')
              }}
            >
              {isRegistering ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default AuthPage
