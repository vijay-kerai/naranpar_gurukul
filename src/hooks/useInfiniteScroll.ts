import { useEffect, useRef } from 'react'

function visibleRoots() {
  return [...document.querySelectorAll<HTMLElement>('[data-scroll-root]')].filter(
    (el) => el.getClientRects().length > 0,
  )
}

function nearBottom(el: HTMLElement, px = 160) {
  return el.scrollTop + el.clientHeight >= el.scrollHeight - px
}

/** Grow a client-side window when a visible list is scrolled near the bottom. */
export function useInfiniteScroll({
  enabled,
  hasMore,
  onLoadMore,
  resetKey,
  watchKey,
}: {
  enabled: boolean
  hasMore: boolean
  onLoadMore: () => void
  resetKey: string
  watchKey: string
}) {
  const onLoadMoreRef = useRef(onLoadMore)
  onLoadMoreRef.current = onLoadMore
  const lockRef = useRef(false)

  useEffect(() => {
    lockRef.current = false
  }, [watchKey])

  useEffect(() => {
    if (!enabled || !hasMore) return
    const roots = visibleRoots()
    if (!roots.length) return

    const maybeLoad = (el: HTMLElement) => {
      if (lockRef.current) return
      if (!nearBottom(el) && el.scrollHeight > el.clientHeight + 8) return
      lockRef.current = true
      onLoadMoreRef.current()
    }

    const onScroll = (e: Event) => maybeLoad(e.currentTarget as HTMLElement)
    for (const root of roots) {
      root.addEventListener('scroll', onScroll, { passive: true })
      maybeLoad(root)
    }
    return () => {
      for (const root of roots) root.removeEventListener('scroll', onScroll)
    }
  }, [enabled, hasMore, resetKey, watchKey])

  useEffect(() => {
    for (const root of document.querySelectorAll<HTMLElement>('[data-scroll-root]')) {
      root.scrollTop = 0
    }
  }, [resetKey])
}
