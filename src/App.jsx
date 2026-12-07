import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Home from './pages/Home'
import BookingForm from './pages/BookingForm'
import History from './pages/History'
import MasterData from './pages/MasterData'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="book" element={<BookingForm />} />
          <Route path="book/:bookingId" element={<BookingForm />} />
          <Route path="history" element={<History />} />
          <Route path="admin" element={<MasterData />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
