import { Pencil, Trash2, Phone, Candy, EyeOff } from 'lucide-react'
import { formatINR, packageLabel } from '../lib/format'

export default function BookingCard({ booking: b, canEdit, onEdit, onDelete, showCenter }) {
  return (
    <div className="rounded-xl border border-brand-100 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-900">{b.donorName}</p>
          {b.mobile && (
            <a href={`tel:${b.mobile}`} className="mt-0.5 flex items-center gap-1 text-sm text-gray-600">
              <Phone className="size-3.5" /> {b.mobile}
            </a>
          )}
        </div>
        <p className="shrink-0 text-lg font-bold text-brand-700">{formatINR(b.totalAmount)}</p>
      </div>

      <p className="mt-1 text-sm text-gray-700">{packageLabel(b)}</p>

      <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold">
        {showCenter && <span className="rounded-full bg-sky-100 px-2 py-1 text-sky-800">{b.centerName}</span>}
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${b.sweetIncluded ? 'bg-pink-100 text-pink-800' : 'bg-gray-100 text-gray-600'}`}>
          <Candy className="size-3" /> {b.sweetIncluded ? 'Sweet included' : 'No sweet'}
        </span>
        {b.isAnonymous && (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-1 text-indigo-800">
            <EyeOff className="size-3" /> Gupt Daan
          </span>
        )}
        <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-900">
          By {b.bookedByCode} · {b.bookedByName}
        </span>
      </div>

      {b.notes && <p className="mt-2 text-sm italic text-gray-500">“{b.notes}”</p>}

      {canEdit && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={onEdit} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 active:bg-gray-50">
            <Pencil className="size-4" /> Edit
          </button>
          <button onClick={onDelete} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-red-200 text-sm font-semibold text-red-700 active:bg-red-50">
            <Trash2 className="size-4" /> Delete
          </button>
        </div>
      )}
    </div>
  )
}
