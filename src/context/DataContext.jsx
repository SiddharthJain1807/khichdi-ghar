import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { subscribeCenters, subscribePackages, subscribeSettings } from '../services/db'

const DataContext = createContext(null)
export const useData = () => useContext(DataContext)

// Shared live master data (centers, packages, sweet price). Mounted only after login.
export function DataProvider({ children }) {
  const [centers, setCenters] = useState(null)
  const [packages, setPackages] = useState(null)
  const [settings, setSettings] = useState({ sweetPrice: 2000 })

  useEffect(() => {
    const unsubs = [subscribeCenters(setCenters), subscribePackages(setPackages), subscribeSettings(setSettings)]
    return () => unsubs.forEach((u) => u())
  }, [])

  const value = useMemo(
    () => ({
      ready: centers !== null && packages !== null,
      centers: centers || [],
      activeCenters: (centers || []).filter((c) => c.active),
      packages: packages || [],
      activePackages: (packages || []).filter((p) => p.active),
      settings
    }),
    [centers, packages, settings]
  )
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
