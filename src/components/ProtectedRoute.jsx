import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { DataProvider } from '../context/DataContext'

export default function ProtectedRoute() {
  const { admin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Loader2 className="size-8 animate-spin text-brand-600" />
      </div>
    )
  }
  if (!admin) return <Navigate to="/login" state={{ from: location }} replace />
  return (
    <DataProvider>
      <Outlet />
    </DataProvider>
  )
}
