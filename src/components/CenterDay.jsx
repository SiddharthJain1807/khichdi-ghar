import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { dayOfWeek } from '../lib/dates'
import { DAY_NAMES } from '../lib/format'
import { poolTotal, deleteBooking } from '../services/db'
import { useData } from '../context/DataContext'
import { centerColor } from '../lib/centerColors'
import BookingCard from './BookingCard'
import KitchenPlanCard from './KitchenPlanCard'
import { ConfirmDialog } from './Modal'

export default function CenterDay({ center, date, bookings, admin }) {
  const navigate = useNavigate()
  const { centers } = useData()
  const [toDelete, setToDelete] = useState(null)
  const [busy, setBusy] = useState(false)

  const operates = center.activeDays.includes(dayOfWeek(date))
  const color = centerColor(centers, center.id)

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await deleteBooking(toDelete.id)
      setToDelete(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900">
          <span className="size-3 rounded-full" style={{ backgroundColor: color }} />
          {center.name}
        </h3>
        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
          {bookings.length} booking{bookings.length === 1 ? '' : 's'}
        </span>
      </div>

      {!operates && (
        <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
          {center.name} operates only on {center.activeDays.map((d) => DAY_NAMES[d]).join(', ')}.
        </p>
      )}

      {bookings.length === 0 && operates && (
        <p className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">
          No bookings yet — this date is open ({center.slotTime || '10:00'} AM slot).
        </p>
      )}

      {bookings.map((b) => (
        <BookingCard
          key={b.id}
          booking={b}
          canEdit={b.bookedByCode === admin.code}
          onEdit={() => navigate(`/book/${b.id}`)}
          onDelete={() => setToDelete(b)}
        />
      ))}

      {(bookings.length > 0 || operates) && (
        <KitchenPlanCard date={date} center={center} pooled={poolTotal(bookings)} admin={admin} />
      )}

      {operates && (
        <button
          onClick={() => navigate(`/book?center=${center.id}&date=${date}`)}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-base font-bold text-white shadow active:bg-brand-700"
        >
          <Plus className="size-5" /> Book This Date
        </button>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this booking?"
          message={`${toDelete.donorName}'s booking of ₹${toDelete.totalAmount.toLocaleString('en-IN')} will be permanently removed.`}
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </section>
  )
}
