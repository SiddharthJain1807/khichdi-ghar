import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { subscribeBookingsInRange } from '../services/db'
import { todayISO, addYearsISO, dayOfWeek } from '../lib/dates'
import { useData } from '../context/DataContext'
import { centerColor } from '../lib/centerColors'

const pad = (n) => String(n).padStart(2, '0')
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// centerId: 'all' or a center id. Days where the chosen center(s) don't operate are greyed out.
// Dots = one per booking (max 3), coloured by center.
export default function Calendar({ centerId = 'all', selected, onSelect }) {
  const { centers, activeCenters } = useData()
  const today = todayISO()
  const maxDate = addYearsISO(today, 1)

  const [month, setMonth] = useState((selected || today).slice(0, 7))
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    if (selected) setMonth(selected.slice(0, 7))
  }, [selected])

  const [y, m] = month.split('-').map(Number)
  const first = `${month}-01`
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const last = `${month}-${pad(daysInMonth)}`

  useEffect(() => subscribeBookingsInRange(first, last, setBookings), [first, last])

  const byDate = useMemo(() => {
    const map = {}
    for (const b of bookings) {
      if (centerId !== 'all' && b.centerId !== centerId) continue
      ;(map[b.date] ||= []).push(b)
    }
    return map
  }, [bookings, centerId])

  const relevant = centerId === 'all' ? activeCenters : activeCenters.filter((c) => c.id === centerId)
  const isEnabled = (iso) =>
    iso >= today && iso <= maxDate && relevant.some((c) => c.activeDays.includes(dayOfWeek(iso)))

  const shift = (delta) => {
    const d = new Date(Date.UTC(y, m - 1 + delta, 1))
    setMonth(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`)
  }

  const cells = [...Array(dayOfWeek(first)).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <button
          onClick={() => shift(-1)}
          disabled={month <= today.slice(0, 7)}
          aria-label="Previous month"
          className="grid size-11 place-items-center rounded-full active:bg-brand-100 disabled:opacity-30"
        >
          <ChevronLeft className="size-6" />
        </button>
        <h3 className="font-bold text-gray-900">{MONTHS[m - 1]} {y}</h3>
        <button
          onClick={() => shift(1)}
          disabled={month >= maxDate.slice(0, 7)}
          aria-label="Next month"
          className="grid size-11 place-items-center rounded-full active:bg-brand-100 disabled:opacity-30"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-xs font-semibold text-gray-500">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i}>{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <div key={`e${i}`} />
          const iso = `${month}-${pad(d)}`
          const enabled = isEnabled(iso)
          const isSel = iso === selected
          const dots = (byDate[iso] || []).slice(0, 3)
          return (
            <button
              key={iso}
              disabled={!enabled}
              onClick={() => onSelect(iso)}
              aria-label={iso}
              className={`relative flex h-12 items-start justify-center rounded-xl pt-1.5 text-sm ${
                isSel
                  ? 'bg-brand-600 font-bold text-white'
                  : enabled
                    ? 'bg-brand-50 font-medium text-gray-900 active:bg-brand-100'
                    : 'text-gray-300'
              } ${iso === today && !isSel ? 'ring-2 ring-brand-500' : ''}`}
            >
              {d}
              {dots.length > 0 && (
                <span className="absolute bottom-1.5 flex gap-0.5">
                  {dots.map((b) => (
                    <span
                      key={b.id}
                      className="size-1.5 rounded-full ring-1 ring-white"
                      style={{ backgroundColor: centerColor(centers, b.centerId) }}
                    />
                  ))}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
