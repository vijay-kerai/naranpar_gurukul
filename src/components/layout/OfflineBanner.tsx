import { WifiOff } from 'lucide-react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'

export function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null
  return (
    <div className="shrink-0 border-b border-leave/25 bg-leave/10 px-4 py-2">
      <div className="mx-auto flex max-w-5xl items-center gap-2 text-sm font-medium text-leave">
        <WifiOff className="h-4 w-4 shrink-0" />
        <span>You are offline. Cached data is available; changes will sync when back online.</span>
      </div>
    </div>
  )
}
