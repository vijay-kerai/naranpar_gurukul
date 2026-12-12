import { useCallback, useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'pwa-install-dismissed-until'
const DISMISS_DAYS = 14

let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const fn of listeners) fn()
}

function detectIos() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

function detectStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  )
}

function isDismissed() {
  try {
    const until = Number(localStorage.getItem(DISMISS_KEY) || 0)
    return until > Date.now()
  } catch {
    return false
  }
}

/** Call once at app boot so we never miss beforeinstallprompt. */
export function initInstallPromptCapture() {
  if (typeof window === 'undefined') return
  if ((window as Window & { __pwaInstallInit?: boolean }).__pwaInstallInit) return
  ;(window as Window & { __pwaInstallInit?: boolean }).__pwaInstallInit = true

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    notify()
  })

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    notify()
  })
}

export function useInstallPrompt() {
  const [, bump] = useState(0)
  const [installed, setInstalled] = useState(detectStandalone)
  const [dismissed, setDismissed] = useState(isDismissed)
  const isIos = detectIos()

  useEffect(() => {
    initInstallPromptCapture()
    const sync = () => {
      setInstalled(detectStandalone())
      setDismissed(isDismissed())
      bump((n) => n + 1)
    }
    listeners.add(sync)
    sync()
    return () => {
      listeners.delete(sync)
    }
  }, [])

  const dismiss = useCallback(() => {
    const until = Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000
    try {
      localStorage.setItem(DISMISS_KEY, String(until))
    } catch {
      /* ignore */
    }
    setDismissed(true)
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false
    const event = deferredPrompt
    deferredPrompt = null
    notify()
    await event.prompt()
    const { outcome } = await event.userChoice
    if (outcome === 'accepted') setInstalled(true)
    return outcome === 'accepted'
  }, [])

  const canPrompt = Boolean(deferredPrompt) && !installed
  /** Show custom sheet: Chromium when prompt ready, or iOS A2HS help */
  const showPrompt = !installed && !dismissed && (canPrompt || isIos)

  return {
    canPrompt,
    showPrompt,
    installed,
    isIos,
    dismissed,
    promptInstall,
    dismiss,
  }
}
