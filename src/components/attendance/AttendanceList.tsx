import { useMemo } from 'react'
import { useVirtualList } from '../../hooks/useVirtualList'
import type { AttendanceStatus, Student } from '../../types'
import { AttendanceRow } from './AttendanceRow'

export function AttendanceList({
  students,
  marks,
  canEdit,
  isDesktop,
  onStatusChange,
}: {
  students: Student[]
  marks: Record<string, { status: AttendanceStatus }>
  canEdit: boolean
  isDesktop: boolean
  onStatusChange: (studentId: string, status: AttendanceStatus) => void
}) {
  const rowHeight = isDesktop ? 56 : 58
  const resetKey = useMemo(() => students.map((s) => s.id).join('|'), [students])
  const { parentRef, totalHeight, virtualItems, onScroll } = useVirtualList(
    students,
    rowHeight,
    10,
    resetKey,
  )

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card sm:rounded-2xl">
      {isDesktop ? (
        <div className="grid shrink-0 grid-cols-[48px_minmax(0,1.5fr)_72px_72px_minmax(0,1fr)_168px] gap-2 border-b border-line bg-brand-light/50 px-4 py-2.5 text-[0.65rem] font-bold uppercase tracking-wide text-ink-muted">
          <span>#</span>
          <span>Name</span>
          <span>Std</span>
          <span>Room</span>
          <span>Village</span>
          <span>Status</span>
        </div>
      ) : null}
      <div
        ref={parentRef}
        onScroll={onScroll}
        className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
        style={{ paddingBottom: 4 }}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          {virtualItems.map(({ item, offset, index }) => (
            <div
              key={item.id}
              style={{
                position: 'absolute',
                top: offset,
                left: 0,
                right: 0,
                height: rowHeight,
              }}
            >
              <AttendanceRow
                student={item}
                index={index}
                status={marks[item.id]?.status}
                canEdit={canEdit}
                isDesktop={isDesktop}
                onChange={(s) => onStatusChange(item.id, s)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
