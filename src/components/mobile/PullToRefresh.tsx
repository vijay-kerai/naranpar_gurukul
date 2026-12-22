import { Loader2, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { usePullToRefresh } from '../../hooks/usePullToRefresh'

export function PullToRefreshIndicator({
  pull,
  refreshing,
  progress,
}: {
  pull: number
  refreshing: boolean
  progress: number
}) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-end justify-center overflow-hidden"
      style={{
        height: refreshing ? 44 : pull,
        opacity: refreshing || pull > 6 ? 1 : pull / 12,
      }}
      aria-hidden={!refreshing && pull < 8}
    >
      <div
        className={[
          'mb-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white shadow-card',
          refreshing || progress >= 1 ? 'text-brand' : 'text-ink-muted',
        ].join(' ')}
      >
        {refreshing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw
            className="h-4 w-4 transition-transform"
            style={{ transform: `rotate(${progress * 180}deg)` }}
          />
        )}
      </div>
    </div>
  )
}

/** Scroll container with native-feeling pull-to-refresh (mobile only). */
export function PullToRefresh({
  onRefresh,
  disabled = false,
  className = '',
  children,
}: {
  onRefresh: () => Promise<void>
  disabled?: boolean
  className?: string
  children: ReactNode
}) {
  const { scrollerRef, pull, refreshing, pulling, progress } = usePullToRefresh({
    onRefresh,
    disabled,
  })

  return (
    <div
      className={['relative flex min-h-0 flex-1 flex-col overflow-hidden', className]
        .filter(Boolean)
        .join(' ')}
    >
      <PullToRefreshIndicator pull={pull} refreshing={refreshing} progress={progress} />
      <div
        ref={scrollerRef}
        data-scroll-root=""
        className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
        style={{
          transform: pull || refreshing ? `translateY(${refreshing ? 44 : pull * 0.35}px)` : undefined,
          transition: pulling ? undefined : 'transform 160ms ease-out',
        }}
      >
        {children}
      </div>
    </div>
  )
}
