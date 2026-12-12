import { useMemo, useRef, useState, useEffect, type RefObject, type UIEvent } from 'react'

export function useVirtualList<T>(
  items: T[],
  rowHeight = 64,
  overscan = 8,
  /** Change this when the list identity should jump to top (filters), not on every row data tweak. */
  resetKey?: string | number,
  externalRef?: RefObject<HTMLDivElement | null>,
) {
  const internalRef = useRef<HTMLDivElement>(null)
  const parentRef = externalRef ?? internalRef
  const [scrollTop, setScrollTop] = useState(0)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    const el = parentRef.current
    if (!el) return

    const measure = () => setHeight(el.clientHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const raf = requestAnimationFrame(measure)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [items.length, rowHeight])

  useEffect(() => {
    setScrollTop(0)
    const el = parentRef.current
    if (el) el.scrollTop = 0
  }, [resetKey])

  const viewport = height > 0 ? height : 320
  const totalHeight = items.length * rowHeight
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const visibleCount = Math.ceil(viewport / rowHeight) + overscan * 2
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
