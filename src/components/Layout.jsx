import { NavLink, Outlet } from 'react-router-dom'
import { CalendarDays, PlusCircle, History, Settings, LogOut, Utensils } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/',        label: 'Home',    icon: CalendarDays, end: true },
  { to: '/book',    label: 'Book',    icon: PlusCircle },
  { to: '/history', label: 'History', icon: History },
  { to: '/admin',   label: 'Admin',   icon: Settings }
]

export default function Layout() {
  const { admin, signOut } = useAuth()

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-brand-50 md:max-w-2xl">
      {/* Top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-brand-600 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] text-white shadow">
        <div className="flex items-center gap-2">
          <Utensils className="size-6" />
          <h1 className="text-lg font-bold">Khichdi Ghar</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full bg-white/20 py-1 pl-1 pr-3 text-sm">
            <span className="grid size-7 place-items-center rounded-full bg-white text-xs font-bold text-brand-700">
              {admin.code}
            </span>
            <span className="max-w-24 truncate">{admin.name.split(' ')[0]}</span>
          </div>
          <button
            onClick={signOut}
            aria-label="Sign out"
            className="grid size-10 place-items-center rounded-full active:bg-white/20"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </header>

      {/* Page content (extra bottom padding so the nav never covers it) */}
      <main className="flex-1 p-4 pb-28">
        <Outlet />
      </main>

      {/* Bottom navigation – thumb friendly */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
        <ul className="mx-auto grid max-w-md grid-cols-4 md:max-w-2xl">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${
                    isActive ? 'text-brand-700' : 'text-gray-500'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`rounded-full px-5 py-1 ${isActive ? 'bg-brand-100' : ''}`}>
                      <Icon className="size-6" />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
