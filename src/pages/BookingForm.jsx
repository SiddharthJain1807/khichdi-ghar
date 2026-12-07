import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom'
import { AlertTriangle, Loader2, Candy, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { addBooking, updateBooking, getBooking, subscribeBookingsByDate } from '../services/db'
import { todayISO, formatDate, isBookableDate } from '../lib/dates'
import { formatINR, packageLabel } from '../lib/format'
import Calendar from '../components/Calendar'
import { Modal } from '../components/Modal'

const inputCls = 'mt-1 h-12 w-full rounded-xl border border-gray-300 bg-white px-3 text-base outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100'
const Err = ({ children }) => (children ? <p className="mt-1 text-sm font-medium text-red-600">{children}</p> : null)
const Card = ({ title, children }) => (
  <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
    <h2 className="font-bold text-gray-900">{title}</h2>
    {children}
  </section>
)

export default function BookingForm() {
  const { bookingId } = useParams()
  const isEdit = !!bookingId
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { admin } = useAuth()
  const { ready, centers, activeCenters, packages, activePackages, settings } = useData()
  const today = todayISO()

  const [loadState, setLoadState] = useState(isEdit ? 'loading' : 'ready') // loading | ready | missing | forbidden | past
  const [original, setOriginal] = useState(null)

  const [centerId, setCenterId] = useState(params.get('center') || '')
  const [date, setDate] = useState(params.get('date') || '')
  const [donorName, setDonorName] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [mobile, setMobile] = useState('')
  const [pkgId, setPkgId] = useState('')
  const [customMenu, setCustomMenu] = useState('')
  const [customAmount, setCustomAmount] = useState('')
  const [sweet, setSweet] = useState(false)
  const [notes, setNotes] = useState('')

  const [existing, setExisting] = useState([])
  const [ackKey, setAckKey] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // ── Load booking when editing (owner-only, future dates only)
  useEffect(() => {
    if (!isEdit) return
    getBooking(bookingId).then((b) => {
      if (!b) return setLoadState('missing')
      if (b.bookedByCode !== admin.code) return setLoadState('forbidden')
      if (b.date < today) return setLoadState('past')
      setOriginal(b)
      setCenterId(b.centerId)
      setDate(b.date)
      setDonorName(b.donorName)
      setIsAnonymous(!!b.isAnonymous)
      setMobile(b.mobile || '')
      setPkgId(b.packageId)
      setCustomMenu(b.customMenu || '')
      setCustomAmount(b.isCustomPackage ? String(b.packageAmount) : '')
      setSweet(!!b.sweetIncluded)
      setNotes(b.notes || '')
      setAckKey(`${b.date}_${b.centerId}`) // unchanged slot → no conflict prompt
      setLoadState('ready')
    }).catch(() => setLoadState('missing'))
  }, [isEdit, bookingId, admin.code, today])

  // Drop a pre-filled date that isn't valid for the pre-filled center
  useEffect(() => {
    if (!ready || isEdit || !centerId || !date) return
    const c = activeCenters.find((x) => x.id === centerId)
    if (!c || !isBookableDate(date, c)) setDate('')
  }, [ready]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Existing bookings on chosen (date + center) → conflict warning
  useEffect(() => {
    setExisting([])
    if (!centerId || !date) return
    return subscribeBookingsByDate(date, centerId, (list) => setExisting(list.filter((b) => b.id !== bookingId)))
  }, [centerId, date, bookingId])

  const slotKey = centerId && date ? `${date}_${centerId}` : ''
  const showConflict = existing.length > 0 && slotKey && ackKey !== slotKey

  // ── Package list (+ the original package if it has since been archived, so edits keep working)
  const pkgOptions = useMemo(() => {
    const list = [...activePackages]
    if (original && !list.some((p) => p.id === original.packageId)) {
      list.push({ id: original.packageId, name: `${original.packageName} (archived)`, amount: original.packageAmount, isCustom: !!original.isCustomPackage })
    }
    return list
  }, [activePackages, original])

  const selectedPkg = pkgOptions.find((p) => p.id === pkgId)
  const keepOriginalPrice = isEdit && original && original.packageId === pkgId && !original.isCustomPackage

  const baseAmount = !selectedPkg
    ? 0
    : selectedPkg.isCustom
      ? Number(customAmount) || 0
      : keepOriginalPrice ? original.packageAmount : selectedPkg.amount
  const basePackageName = keepOriginalPrice ? original.packageName : selectedPkg?.name || ''
  const sweetAmount = sweet ? (isEdit && original?.sweetIncluded ? original.sweetAmount : settings.sweetPrice) : 0
  const total = baseAmount + sweetAmount

  const onCenterChange = (id) => {
    setCenterId(id)
    const c = activeCenters.find((x) => x.id === id)
    if (date && c && !isBookableDate(date, c)) setDate('')
    setErrors((e) => ({ ...e, center: '', date: '' }))
  }

  const validate = () => {
    const e = {}
    const center = activeCenters.find((c) => c.id === centerId)
    if (!centerId) e.center = 'Select a center.'
    if (!date) e.date = 'Pick a date.'
    else if (center && !isBookableDate(date, center) && !(isEdit && original?.date === date && original?.centerId === centerId))
      e.date = 'This center is not open on that date.'
    if (!donorName.trim()) e.donorName = 'Donor name is required.'
    if (!isAnonymous && !mobile) e.mobile = 'Mobile number is required (or mark as Gupt Daan).'
    else if (mobile && !/^\d{10}$/.test(mobile)) e.mobile = 'Enter a valid 10-digit mobile number.'
    if (!pkgId) e.pkg = 'Select a package.'
    if (selectedPkg?.isCustom) {
      if (!customMenu.trim()) e.customMenu = 'Describe the custom menu.'
      if (!(Number(customAmount) > 0)) e.customAmount = 'Enter the custom amount.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSaving(true)
    setSubmitError('')
    const payload = {
      date,
      centerId,
      centerName: centers.find((c) => c.id === centerId)?.name || '',
      donorName: donorName.trim(),
      mobile,
      isAnonymous,
      packageId: pkgId,
      packageName: basePackageName,
      isCustomPackage: !!selectedPkg.isCustom,
      customMenu: selectedPkg.isCustom ? customMenu.trim() : '',
      packageAmount: baseAmount,
      sweetIncluded: sweet,
      sweetAmount,
      totalAmount: total,
      notes: notes.trim()
    }
    try {
      if (isEdit) await updateBooking(bookingId, payload)
      else await addBooking({ ...payload, bookedByCode: admin.code, bookedByName: admin.name })
      navigate(`/?center=${centerId}&date=${date}`, { replace: true })
    } catch {
      setSubmitError('Could not save the booking. Check your connection and try again.')
      setSaving(false)
    }
  }

  // ── Guard screens
  if (!ready || loadState === 'loading') return <Loader2 className="mx-auto mt-10 size-8 animate-spin text-brand-600" />
  if (loadState !== 'ready') {
    const msg = {
      missing: 'This booking no longer exists.',
      forbidden: 'Only the admin who created this booking can edit it.',
      past: 'Past bookings are read-only.'
    }[loadState]
    return (
      <div className="space-y-4 rounded-2xl bg-white p-6 text-center shadow-sm">
        <Lock className="mx-auto size-9 text-gray-400" />
        <p className="font-medium text-gray-800">{msg}</p>
        <Link to="/" className="inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white">Back to Home</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">{isEdit ? 'Edit Booking' : 'New Booking'}</h2>

      <Card title="1. Center & date">
        <label className="block text-sm font-medium text-gray-700">
          Center
          <select value={centerId} onChange={(e) => onCenterChange(e.target.value)} className={inputCls}>
            <option value="">Select center…</option>
            {activeCenters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Err>{errors.center}</Err>
        </label>

        {centerId ? (
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">
              Date {date && <span className="font-bold text-brand-700">· {formatDate(date)} · 10:00 AM</span>}
            </p>
            <Calendar centerId={centerId} selected={date} onSelect={(d) => { setDate(d); setErrors((e) => ({ ...e, date: '' })) }} />
            <Err>{errors.date}</Err>
          </div>
        ) : (
          <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">Select a center to see its available dates.</p>
        )}

        {existing.length > 0 && !showConflict && (
          <button
            type="button"
            onClick={() => setAckKey('')}
            className="flex w-full items-center gap-2 rounded-xl bg-amber-50 p-3 text-left text-sm font-medium text-amber-900 ring-1 ring-amber-300"
          >
            <AlertTriangle className="size-5 shrink-0" />
            {existing.length} booking{existing.length > 1 ? 's' : ''} already on this date — tap to view
          </button>
        )}
      </Card>

      <Card title="2. Donor details">
        <label className="block text-sm font-medium text-gray-700">
          Donor name
          <input value={donorName} onChange={(e) => setDonorName(e.target.value)} placeholder="Full name" className={inputCls} />
          <Err>{errors.donorName}</Err>
        </label>

        <label className="flex h-12 items-center gap-3 rounded-xl bg-indigo-50 px-3">
          <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="size-5 accent-indigo-600" />
          <span className="text-base font-medium text-indigo-900">Gupt Daan (mobile optional)</span>
        </label>

        <label className="block text-sm font-medium text-gray-700">
          Mobile number {isAnonymous && <span className="text-gray-400">(optional)</span>}
          <input
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            inputMode="numeric"
            type="tel"
            placeholder="10-digit mobile"
            className={inputCls}
          />
          <Err>{errors.mobile}</Err>
        </label>
      </Card>

      <Card title="3. Package">
        <div className="space-y-2">
          {pkgOptions.map((p) => (
            <label
              key={p.id}
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl p-3 ring-1 ${
                pkgId === p.id ? 'bg-brand-50 ring-2 ring-brand-600' : 'ring-gray-200'
              }`}
            >
              <input type="radio" name="pkg" checked={pkgId === p.id} onChange={() => { setPkgId(p.id); setErrors((e) => ({ ...e, pkg: '' })) }} className="size-5 accent-brand-600" />
              <span className="flex-1 text-base font-medium text-gray-900">{p.name}</span>
              <span className="font-bold text-brand-700">
                {p.isCustom ? 'Custom' : formatINR(isEdit && original?.packageId === p.id && !original.isCustomPackage ? original.packageAmount : p.amount)}
              </span>
            </label>
          ))}
          <Err>{errors.pkg}</Err>
        </div>

        {selectedPkg?.isCustom && (
          <div className="space-y-3 rounded-xl bg-gray-50 p-3">
            <label className="block text-sm font-medium text-gray-700">
              Custom menu
              <input value={customMenu} onChange={(e) => setCustomMenu(e.target.value)} placeholder="e.g. Puri + Shaak + Kela" className={inputCls} />
              <Err>{errors.customMenu}</Err>
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Custom amount (₹)
              <input value={customAmount} onChange={(e) => setCustomAmount(e.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="Amount" className={inputCls} />
              <Err>{errors.customAmount}</Err>
            </label>
          </div>
        )}

        <label className="flex h-14 items-center gap-3 rounded-xl bg-pink-50 px-3 ring-1 ring-pink-200">
          <input type="checkbox" checked={sweet} onChange={(e) => setSweet(e.target.checked)} className="size-5 accent-pink-600" />
          <Candy className="size-5 text-pink-700" />
          <span className="flex-1 text-base font-medium text-pink-900">
            Include Sweet (+{formatINR(isEdit && original?.sweetIncluded ? original.sweetAmount : settings.sweetPrice)})
          </span>
        </label>

        <div className="flex items-center justify-between rounded-xl bg-brand-600 p-4 text-white">
          <span className="font-medium">Total amount</span>
          <span className="text-2xl font-bold">{formatINR(total)}</span>
        </div>
      </Card>

      <Card title="4. Notes">
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Optional notes (occasion, instructions…)" className="w-full rounded-xl border border-gray-300 p-3 text-base outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100" />
        <label className="block text-sm font-medium text-gray-700">
          Booked by
          <input value={`${isEdit ? original.bookedByName : admin.name} (${isEdit ? original.bookedByCode : admin.code})`} readOnly className="mt-1 h-12 w-full rounded-xl border border-gray-200 bg-gray-100 px-3 text-base text-gray-600" />
        </label>
      </Card>

      {submitError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{submitError}</p>}

      <div className="grid grid-cols-3 gap-3">
        <button type="button" onClick={() => navigate(-1)} className="h-14 rounded-xl border border-gray-300 bg-white font-semibold text-gray-700 active:bg-gray-50">Cancel</button>
        <button type="submit" disabled={saving} className="col-span-2 h-14 rounded-xl bg-brand-600 text-base font-bold text-white shadow active:bg-brand-700 disabled:opacity-60">
          {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Confirm Booking'}
        </button>
      </div>

      {showConflict && (
        <Modal>
          <div className="flex items-center gap-2 text-amber-700">
            <AlertTriangle className="size-6" />
            <h3 className="text-lg font-bold">Date already has bookings</h3>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            {centers.find((c) => c.id === centerId)?.name} on {formatDate(date)} already has {existing.length} booking{existing.length > 1 ? 's' : ''}:
          </p>
          <ul className="mt-3 space-y-2">
            {existing.map((b) => (
              <li key={b.id} className="rounded-xl bg-amber-50 p-3 text-sm ring-1 ring-amber-200">
                <p className="font-semibold text-gray-900">{b.donorName}</p>
                <p className="text-gray-700">{packageLabel(b)}</p>
                <p className="text-gray-600">
                  Sweet: <b>{b.sweetIncluded ? 'Yes' : 'No'}</b> · {formatINR(b.totalAmount)} · By {b.bookedByCode} ({b.bookedByName})
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setDate('')} className="h-12 rounded-xl border border-gray-300 font-semibold text-gray-700 active:bg-gray-50">Cancel</button>
            <button type="button" onClick={() => setAckKey(slotKey)} className="h-12 rounded-xl bg-brand-600 font-semibold text-white active:bg-brand-700">OK, Continue Booking</button>
          </div>
        </Modal>
      )}
    </form>
  )
}
