import { useCallback, useEffect, useRef, useState } from 'react'
import { useIsDesktop } from './useMediaQuery'

export const PTR_THRESHOLD = 68
export const PTR_MAX = 110

export function usePullToRefresh({
  onRefresh,
  disabled = false,
}: {
  onRefresh: () => Promise<void>
  disabled?: boolean
}) {
  const isDesktop = useIsDesktop()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const startY = useRef(0)
  const pulling = useRef(false)
  const pullRef = useRef(0)
  const refreshingRef = useRef(false)
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [isPulling, setIsPulling] = useState(false)
  const onRefreshRef = useRef(onRefresh)
  onRefreshRef.current = onRefresh

  const enabled = !isDesktop && !disabled

  const setPullBoth = (v: number) => {
    pullRef.current = v
    setPull(v)
  }

  const finish = useCallback(async (distance: number) => {
    if (distance < PTR_THRESHOLD) {
      setPullBoth(0)
      setIsPulling(false)
      return
    }
    refreshingRef.current = true
    setRefreshing(true)
    setPullBoth(PTR_THRESHOLD)
    setIsPulling(false)
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(12)
      }
      await onRefreshRef.current()
    } finally {
      refreshingRef.current = false
      setRefreshing(false)
      setPullBoth(0)
    }
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el || !enabled) return

    const onStart = (e: TouchEvent) => {
      if (refreshingRef.current) return
      if (el.scrollTop > 0) {
        pulling.current = false
        return
      }
      startY.current = e.touches[0]?.clientY ?? 0
      pulling.current = true
      setIsPulling(true)
    }

    const onMove = (e: TouchEvent) => {
      if (refreshingRef.current || !pulling.current) return
      if (el.scrollTop > 0) {
        pulling.current = false
        setPullBoth(0)
        setIsPulling(false)
        return
      }
      const y = e.touches[0]?.clientY ?? 0
      const dy = y - startY.current
      if (dy <= 0) {
        setPullBoth(0)
        return
      }
      const damped = Math.min(PTR_MAX, dy * 0.45)
      setPullBoth(damped)
      if (damped > 8) e.preventDefault()
    }

    const onEnd = () => {
      if (refreshingRef.current || !pulling.current) return
      pulling.current = false
      void finish(pullRef.current)
    }

    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', onEnd)
    el.addEventListener('touchcancel', onEnd)
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onEnd)
    }
  }, [enabled, finish])

  return {
    scrollerRef,
    pull,
    refreshing,
    pulling: isPulling,
    enabled,
    progress: Math.min(1, pull / PTR_THRESHOLD),
  }
}
