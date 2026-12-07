import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  onAuthStateChanged, signInWithPopup, signInWithRedirect,
  signOut as fbSignOut, setPersistence, browserLocalPersistence
} from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'
import { getAdminByEmail } from '../services/db'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  // admin = { code, name, email, active } once verified against the admins list
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Session survives refresh / app restart (stored locally by Firebase Auth).
    setPersistence(auth, browserLocalPersistence).catch(() => {})

    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdmin(null)
        setLoading(false)
        return
      }
      try {
        const record = await getAdminByEmail(user.email)
        if (!record || !record.active) {
          setError(`${user.email} is not an active admin of Khichdi Ghar.`)
          await fbSignOut(auth)
          setAdmin(null)
        } else {
          setError('')
          setAdmin(record)
        }
      } catch (e) {
        setError('Could not verify your admin access. Check your connection and try again.')
        await fbSignOut(auth)
        setAdmin(null)
      } finally {
        setLoading(false)
      }
    })
  }, [])

  const signIn = useCallback(async () => {
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (e) {
      // Popups can be blocked in installed PWAs / some mobile browsers → fall back to redirect.
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) {
        return signInWithRedirect(auth, googleProvider)
      }
      if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
        setError('Sign-in failed. Please try again.')
      }
    }
  }, [])

  const signOut = useCallback(() => fbSignOut(auth), [])

  return (
    <AuthContext.Provider value={{ admin, loading, error, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
