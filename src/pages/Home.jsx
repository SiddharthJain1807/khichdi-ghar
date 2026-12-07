import { CalendarDays } from 'lucide-react'
import ComingSoon from '../components/ComingSoon'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { admin } = useAuth()
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold text-gray-900">Jai Jinendra, {admin.name.split(' ')[0]} 🙏</p>
      <ComingSoon icon={CalendarDays} title="Calendar & Daily Kitchen Plan" phase={3}>
        Center tabs, date strip, bookings for the day, pooled total and the Final Kitchen Menu will appear here.
      </ComingSoon>
    </div>
  )
}
