import {
  useEffect,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import {
  clearAuthSession,
  getAccessToken,
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
} from '../api/authApi'
import type { AuthUser } from '../types/auth'
import { AuthContext } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getAccessToken()))
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    let active = true
    const onSessionExpired = () => {
      if (active) {
        setUser(null)
        setSessionError('Сессия истекла. Войдите в аккаунт снова.')
        setIsLoading(false)
      }
    }

    window.addEventListener('music-diary:session-expired', onSessionExpired)
    if (getAccessToken()) {
      getCurrentUser()
        .then((currentUser) => {
          if (active) setUser(currentUser)
        })
        .catch(() => {
          if (active) {
            setUser(null)
            setSessionError(
              getAccessToken()
                ? 'Не удалось проверить сессию. Проверьте подключение к серверу.'
                : 'Сессия завершена. Войдите в аккаунт снова.',
            )
          }
        })
        .finally(() => {
          if (active) setIsLoading(false)
        })
    }

    return () => {
      active = false
      window.removeEventListener('music-diary:session-expired', onSessionExpired)
    }
  }, [])

  async function login(email: string, password: string): Promise<void> {
    const result = await loginRequest(email, password)
    setSessionError('')
    setUser(result.user)
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    const result = await registerRequest(name, email, password)
    setSessionError('')
    setUser(result.user)
  }

  function logout(): void {
    clearAuthSession()
    setSessionError('')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        sessionError,
        login,
        register,
        logout,
        updateUser: setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
