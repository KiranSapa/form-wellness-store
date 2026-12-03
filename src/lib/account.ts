import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import { store } from './store'

export type User = { email: string; phone: string; name: string }

type EmailLink = { type: 'signup' | 'recovery' | 'error'; accessToken: string; refreshToken: string; message: string }

let emailLink: EmailLink | null = null

/**
 * Supabase email links return with tokens in the URL fragment. Capture them before the hash router
 * runs and remove them from the address bar and history.
 */
export function captureEmailLink() {
  const params = new URLSearchParams(window.location.hash.slice(1))
  const accessToken = params.get('access_token')
  const error = params.get('error_description')
  if (!accessToken && !error) return
  emailLink = {
    type: error ? 'error' : params.get('type') === 'recovery' ? 'recovery' : 'signup',
    accessToken: accessToken ?? '',
    refreshToken: params.get('refresh_token') ?? '',
    message: error ?? '',
  }
  window.history.replaceState(null, '', `${window.location.pathname}#/account`)
}

export function useAccount() {
  const live = store.mode === 'live'
  /** undefined while the session is being checked */
  const [user, setUser] = useState<User | null | undefined>(live ? undefined : null)
  const [recoveryToken, setRecoveryToken] = useState(emailLink?.type === 'recovery' ? emailLink.accessToken : '')
  const [linkError, setLinkError] = useState(emailLink?.type === 'error' ? emailLink.message : '')

  useEffect(() => {
    if (!live) return
    const link = emailLink
    const request =
      link?.type === 'signup'
        ? api<{ user: User }>('/account/session', { body: { accessToken: link.accessToken, refreshToken: link.refreshToken } })
        : api<{ user: User | null }>('/account/me')
    request.then(
      (data) => {
        emailLink = null
        setUser(data.user)
      },
      (error: Error) => {
        emailLink = null
        if (link?.type === 'signup') setLinkError(error.message)
        setUser(null)
      },
    )
  }, [live])

  const signOut = useCallback(async () => {
    await api('/account/logout', { method: 'POST' })
    setUser(null)
  }, [])

  const finishRecovery = useCallback(() => {
    setRecoveryToken('')
    setUser(null)
  }, [])

  return { available: live, user, setUser, signOut, recoveryToken, finishRecovery, linkError, clearLinkError: () => setLinkError('') }
}

export type AccountApi = ReturnType<typeof useAccount>
