import { useEffect, useState } from 'react'
import { Utensils, MapPin, Package } from 'lucide-react'
import { subscribeCenters, subscribePackages, subscribeSettings } from './services/db'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function App() {
  const [centers, setCenters] = useState(null)
  const [packages, setPackages] = useState([])
  const [settings, setSettings] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const onErr = (e) => setError(e.message)
    // NOTE: with the production firestore.rules these reads need login (Phase 2).
    // For this Phase 1 smoke test, temporarily use open test-mode rules (see README).
    const u1 = subscribeCenters(setCenters)
    const u2 = subscribePackages(setPackages)
    const u3 = subscribeSettings(setSettings)
    return () => { u1(); u2(); u3() }
  }, [])

  return (
    <main className="mx-auto max-w-md p-4 space-y-4">
      <header className="flex items-center gap-2 text-brand-700">
        <Utensils className="size-7" />
        <h1 className="text-2xl font-bold">Khichdi Ghar</h1>
      </header>

      <p className="text-sm rounded-lg bg-brand-100 p-3 text-brand-700">
        Phase 1 check: if the data below shows up, Firebase + seed are working.
      </p>
      {error && <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{error}</p>}

      <section className="rounded-xl bg-white p-4 shadow-sm space-y-2">
        <h2 className="flex items-center gap-2 font-semibold"><MapPin className="size-4" /> Centers</h2>
        {centers === null && <p className="text-sm text-gray-500">Loading…</p>}
        {centers?.map((c) => (
          <div key={c.id} className="flex justify-between text-sm">
            <span>{c.name}</span>
            <span className="text-gray-500">{c.activeDays.length === 7 ? 'Every day' : c.activeDays.map((d) => DAYS[d]).join(', ')} · {c.slotTime}</span>
          </div>
        ))}
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm space-y-2">
        <h2 className="flex items-center gap-2 font-semibold"><Package className="size-4" /> Packages</h2>
        {packages.map((p) => (
          <div key={p.id} className="flex justify-between text-sm">
            <span>{p.name}</span>
            <span className="font-medium">{p.isCustom ? 'Custom' : `₹${p.amount.toLocaleString('en-IN')}`}</span>
          </div>
        ))}
        {settings && <p className="pt-2 text-sm text-gray-600">Sweet add-on: ₹{settings.sweetPrice.toLocaleString('en-IN')}</p>}
      </section>
    </main>
  )
}
