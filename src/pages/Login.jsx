import { Navigate, useLocation } from 'react-router-dom'
import { Loader2, Utensils } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/>
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/>
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/>
    </svg>
  )
}

export default function Login() {
  const { admin, loading, error, signIn } = useAuth()
  const location = useLocation()

  if (admin) return <Navigate to={location.state?.from?.pathname || '/'} replace />

  return (
    <div className="mx-auto grid min-h-dvh max-w-md place-items-center p-6">
      <div className="w-full space-y-8 text-center">
        <div className="space-y-3">
          <div className="mx-auto grid size-20 place-items-center rounded-3xl bg-brand-600 text-white shadow-lg">
            <Utensils className="size-10" />
          </div>
          <h1 className="text-3xl font-bold text-brand-700">Khichdi Ghar</h1>
          <p className="text-gray-600">Donation & kitchen slot booking</p>
        </div>

        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-600">Admins sign in with their Google account.</p>

          <button
            onClick={signIn}
            disabled={loading}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white text-base font-semibold text-gray-800 shadow-sm active:bg-gray-50 disabled:opacity-60"
          >
            {loading ? <Loader2 className="size-5 animate-spin" /> : <GoogleG />}
            Sign in with Google
          </button>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
