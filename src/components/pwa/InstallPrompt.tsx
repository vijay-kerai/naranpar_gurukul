import { Download, Share, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'
import { Button } from '../../ui/Button'

/** Bottom-sheet install promo — web.dev pattern: capture event, show after short delay, prompt() only on tap. */
export function InstallPrompt() {
  const { showPrompt, canPrompt, isIos, promptInstall, dismiss } = useInstallPrompt()
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!showPrompt) {
      setVisible(false)
      return
    }
    // Let the user land first; then surface the sheet (engagement-friendly).
    const t = window.setTimeout(() => setVisible(true), 2500)
    return () => window.clearTimeout(t)
  }, [showPrompt])

  if (!visible || !showPrompt) return null

  async function onInstall() {
    if (!canPrompt || busy) return
    setBusy(true)
    try {
      const ok = await promptInstall()
      if (ok) setVisible(false)
    } finally {
      setBusy(false)
    }
  }

  function onClose() {
    dismiss()
    setVisible(false)
  }

  return (
    <div
      className="fixed inset-x-0 bottom-[calc(var(--nav-h)+var(--safe-bottom)+8px)] z-[55] px-3 pt-2 lg:bottom-6 lg:left-1/2 lg:max-w-md lg:-translate-x-1/2 lg:px-0"
      role="dialog"
      aria-labelledby="pwa-install-title"
      aria-modal="false"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <div className="flex items-start gap-3 p-4">
          <img
            src="/icons/icon-192.png"
            alt=""
            className="h-12 w-12 shrink-0 rounded-xl bg-brand-light object-contain p-1"
          />
          <div className="min-w-0 flex-1">
            <h2 id="pwa-install-title" className="text-sm font-bold text-ink">
              Install Gurukul Attendance
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {isIos
                ? 'Add to your Home Screen for faster access, like a normal app.'
                : 'Install for one-tap access, offline-ready attendance on this device.'}
            </p>
          </div>
          <button
            type="button"
            className="btn-ghost btn-sm !min-h-8 !px-2"
            aria-label="Dismiss"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIos ? (
          <div className="border-t border-line bg-page/80 px-4 py-3">
            <p className="flex items-start gap-2 text-xs text-ink-muted">
              <Share className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>
                Tap <strong className="text-ink">Share</strong> in Safari, then{' '}
                <strong className="text-ink">Add to Home Screen</strong>.
              </span>
            </p>
            <Button variant="secondary" className="mt-3 w-full" onClick={onClose}>
              Got it
            </Button>
          </div>
        ) : (
          <div className="flex gap-2 border-t border-line px-4 py-3">
            <Button variant="ghost" className="flex-1" onClick={onClose}>
              Not now
            </Button>
            <Button className="flex-1" loading={busy} onClick={() => void onInstall()}>
              <Download className="h-4 w-4" />
              Install
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
