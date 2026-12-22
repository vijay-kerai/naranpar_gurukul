import { useMemo } from 'react'
import { PullToRefreshIndicator } from '../mobile/PullToRefresh'
import { usePullToRefresh } from '../../hooks/usePullToRefresh'
import { useVirtualList } from '../../hooks/useVirtualList'
import { useLocale } from '../../i18n/LocaleContext'
import type { AttendanceMark, AttendanceStatus, Student } from '../../types'
import { AttendanceRow } from './AttendanceRow'

export function AttendanceList({
  students,
  marks,
  canEdit,
  isDesktop,
  onStatusChange,
  onEditRemark,
  remarkStudentId,
  onRefresh,
  refreshDisabled = false,
}: {
  students: Student[]
  marks: Record<string, AttendanceMark>
  canEdit: boolean
  isDesktop: boolean
  onStatusChange: (studentId: string, status: AttendanceStatus) => void
  onEditRemark?: (studentId: string) => void
  remarkStudentId?: string | null
  onRefresh?: () => Promise<void>
  refreshDisabled?: boolean
}) {
  const { t } = useLocale()
  const rowHeight = isDesktop ? 76 : 84
  const resetKey = useMemo(() => students.map((s) => s.id).join('|'), [students])

  const ptr = usePullToRefresh({
    onRefresh: onRefresh ?? (async () => {}),
    disabled: !onRefresh || refreshDisabled || isDesktop,
  })

  const { parentRef, totalHeight, virtualItems, onScroll } = useVirtualList(
    students,
    rowHeight,
    10,
    resetKey,
    onRefresh && !isDesktop ? ptr.scrollerRef : undefined,
  )

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card sm:rounded-2xl">
      {isDesktop ? (
        <div className="grid shrink-0 grid-cols-[40px_48px_minmax(0,1.5fr)_72px_72px_minmax(0,1fr)_168px] gap-2 border-b border-line bg-brand-light/50 px-4 py-2.5 text-[0.65rem] font-bold uppercase tracking-wide text-ink-muted">
          <span>{t('attendance.colIndex')}</span>
          <span>{t('attendance.colPhoto')}</span>
          <span>{t('attendance.colName')}</span>
          <span>{t('attendance.colStd')}</span>
          <span>{t('attendance.colRoom')}</span>
          <span>{t('attendance.colVillage')}</span>
          <span>{t('attendance.colStatus')}</span>
        </div>
      ) : null}

      {!isDesktop && onRefresh ? (
        <PullToRefreshIndicator
          pull={ptr.pull}
          refreshing={ptr.refreshing}
          progress={ptr.progress}
        />
      ) : null}

      <div
        ref={parentRef}
        onScroll={onScroll}
        className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
        style={{
          paddingBottom: 4,
          transform:
            !isDesktop && onRefresh && (ptr.pull || ptr.refreshing)
              ? `translateY(${ptr.refreshing ? 44 : ptr.pull * 0.35}px)`
              : undefined,
          transition: ptr.pulling ? undefined : 'transform 160ms ease-out',
        }}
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
                remark={marks[item.id]?.remark}
                canEdit={canEdit}
                isDesktop={isDesktop}
                remarkActive={remarkStudentId === item.id}
                onChange={(s) => onStatusChange(item.id, s)}
                onEditRemark={onEditRemark ? () => onEditRemark(item.id) : undefined}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}