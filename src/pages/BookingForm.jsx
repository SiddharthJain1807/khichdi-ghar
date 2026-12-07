import { PlusCircle } from 'lucide-react'
import ComingSoon from '../components/ComingSoon'

export default function BookingForm() {
  return (
    <ComingSoon icon={PlusCircle} title="New Booking" phase={3}>
      Center, date, conflict warning, donor details, package + sweet and notes.
    </ComingSoon>
  )
}
