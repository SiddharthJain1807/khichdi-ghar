import { History as HistoryIcon } from 'lucide-react'
import ComingSoon from '../components/ComingSoon'

export default function History() {
  return (
    <ComingSoon icon={HistoryIcon} title="Booking History" phase={4}>
      Read-only archive of past bookings with search and Center / Admin / Month filters.
    </ComingSoon>
  )
}
