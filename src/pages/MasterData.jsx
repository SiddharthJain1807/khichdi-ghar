import { Settings } from 'lucide-react'
import ComingSoon from '../components/ComingSoon'

export default function MasterData() {
  return (
    <ComingSoon icon={Settings} title="Admin Master Data" phase={5}>
      Manage packages, sweet price, centers (operating days) and admins.
    </ComingSoon>
  )
}
