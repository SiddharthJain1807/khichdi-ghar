import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { subscribeBookingsByDate } from '../services/db'
import { todayISO, formatDate, dayOfWeek } from '../lib/dates'
import { centerColor } from '../lib/centerColors'
import Calendar from '../components/Calendar'
import CenterDay from '../components/CenterDay'

export default function Home() {
  const { admin } = useAuth()
  const { ready, centers, activeCenters } = useData()
  const [params, setParams] = useSearchParams()
  const [dayBookings, setDayBookings] = useState([])

  const today = todayISO()
  const centerId = params.get('center') || 'all'
  const date = params.get('date') || today

  const update = (patch) =>
    setParams({ center: centerId, date, ...patch }, { replace: true })

  useEffect(() => subscribeBookingsByDate(date, 'all', setDayBookings), [date])

  if (!ready) return <Loader2 className="mx-auto mt-10 size-8 animate-spin text-brand-600" />

  const shown =
    centerId === 'all'
      ? activeCenters.filter(
          (c) => c.activeDays.includes(dayOfWeek(date)) || dayBookings.some((b) => b.centerId === c.id)
        )
      : activeCenters.filter((c) => c.id === centerId)

  const tabs = [{ id: 'all', name: 'All' }, ...activeCenters]

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold text-gray-900">Jai Jinendra, {admin.name.split(' ')[0]} 🙏</p>

      {/* Center filter tabs */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => update({ center: t.id })}
            className={`h-11 shrink-0 rounded-full px-5 text-sm font-semibold ${
              centerId === t.id ? 'bg-brand-600 text-white shadow' : 'bg-white text-gray-700 ring-1 ring-gray-200'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      <Calendar centerId={centerId} selected={date} onSelect={(d) => update({ date: d })} />

      {centerId === 'all' && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-gray-600">
          {activeCenters.map((c) => (
            <span key={c.id} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: centerColor(centers, c.id) }} />
              {c.name}
            </span>
          ))}
        </div>
      )}

      <h2 className="pt-2 text-xl font-bold text-gray-900">{formatDate(date)}</h2>

      {shown.length === 0 ? (
        <p className="rounded-xl bg-white p-4 text-sm text-gray-600">No center operates on this date.</p>
      ) : (
        shown.map((c) => (
          <CenterDay
            key={`${date}_${c.id}`}
            center={c}
            date={date}
            admin={admin}
            bookings={dayBookings.filter((b) => b.centerId === c.id)}
          />
        ))
      )}
    </div>
  )
}
