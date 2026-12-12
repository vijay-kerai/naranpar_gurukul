import { useEffect, useState } from 'react'
import { Button } from '../../ui/Button'

export function PwaUpdateToast() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const check = () => {
      if (window.__pwaNeedRefresh) setVisible(true)
    }
    check()
    window.addEventListener('pwa-need-refresh', check)
    return () => window.removeEventListener('pwa-need-refresh', check)
  }, [])

  if (!visible) return null

  return (
    <div className="fixed bottom-[calc(var(--nav-h)+var(--safe-bottom)+12px)] left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-line bg-white p-3 shadow-card lg:bottom-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink">Update available</p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setVisible(false)}>
            Later
          </Button>
          <Button
            size="sm"
            onClick={() => {
              void window.__pwaUpdateSW?.(true)
            }}
          >
            Reload
          </Button>
        </div>
      </div>
    </div>
  )
}
