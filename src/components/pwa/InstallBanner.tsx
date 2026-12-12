import { Download, X } from 'lucide-react'
import { useState } from 'react'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'
import { Button } from '../../ui/Button'

export function InstallBanner() {
  const { canInstall, promptInstall } = useInstallPrompt()
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('pwa-install-dismissed') === '1',
  )

  if (!canInstall || dismissed) return null

  return (
    <div className="shrink-0 border-b border-brand/20 bg-brand-light/80 px-4 py-2 lg:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
        <p className="text-sm font-medium text-ink">Install Gurukul Attendance for quick access</p>
        <div className="flex shrink-0 items-center gap-1">
          <Button size="sm" onClick={() => void promptInstall()}>
            <Download className="h-4 w-4" />
            Install
          </Button>
          <button
            type="button"
            className="btn-ghost btn-sm !px-2"
            aria-label="Dismiss"
            onClick={() => {
              sessionStorage.setItem('pwa-install-dismissed', '1')
              setDismissed(true)
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
