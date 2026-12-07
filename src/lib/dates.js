// All dates are stored as 'YYYY-MM-DD' strings in India time (IST), so "today" is
// the same for every admin regardless of device timezone.
const IST = 'Asia/Kolkata'

export function todayISO() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: IST }).format(new Date())
}

export function addYearsISO(iso, years = 1) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y + years, m - 1, d))
  return dt.toISOString().slice(0, 10)
}

// 0 = Sunday ... 6 = Saturday (timezone-safe because we parse the string at UTC)
export function dayOfWeek(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function isBookableDate(iso, center) {
  const today = todayISO()
  if (iso < today || iso > addYearsISO(today, 1)) return false
  return center.activeDays.includes(dayOfWeek(iso))
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IN', {
    timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  })
}

export const kitchenPlanId = (date, centerId) => `${date}_${centerId}`
