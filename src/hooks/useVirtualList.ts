import { useMemo, useRef, useState, useEffect, type UIEvent } from 'react'

export function useVirtualList<T>(items: T[], rowHeight = 64, overscan = 8) {
  const parentRef = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [height, setHeight] = useState(480)

  useEffect(() => {
    const el = parentRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setHeight(el.clientHeight || 480))
    ro.observe(el)
    setHeight(el.clientHeight || 480)
    return () => ro.disconnect()
  }, [])

  const totalHeight = items.length * rowHeight
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const visibleCount = Math.ceil(height / rowHeight) + overscan * 2
  const end = Math.min(items.length, start + visibleCount)

  const virtualItems = useMemo(
    () =>
      items.slice(start, end).map((item, i) => ({
        item,
        index: start + i,
        offset: (start + i) * rowHeight,
      })),
    [items, start, end, rowHeight],
  )

  function onScroll(e: UIEvent<HTMLDivElement>) {
    setScrollTop(e.currentTarget.scrollTop)
  }

  return { parentRef, totalHeight, virtualItems, onScroll, rowHeight }
}
