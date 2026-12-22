import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/LocaleContext'
import type { AttendanceStatus } from '../../types'
import { Button } from '../../ui/Button'

export function RemarkBar({
  open,
  name,
  status,
  initial,
  onClose,
  onSave,
}: {
  open: boolean
  name: string
  status: Extract<AttendanceStatus, 'A' | 'L'>
  initial: string
  onClose: () => void
  onSave: (remark: string) => void
}) {
  const { t } = useLocale()
  const [value, setValue] = useState(initial)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setValue(initial)
    const id = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(id)
  }, [open, initial, name])

  if (!open) return null

  const title =
    status === 'A'
      ? t('attendance.remarkAbsentTitle', { name })
      : t('attendance.remarkLeaveTitle', { name })

  return (
    <div
      className="mb-2 rounded-xl border border-line bg-page px-2.5 py-2"
      role="dialog"
      aria-label={title}
    >
      <div className="mb-1.5 flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-xs font-semibold text-ink">{title}</p>
        <button
          type="button"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-white hover:text-ink"
          aria-label={t('common.cancel')}
          onClick={onClose}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          className="input min-h-10 min-w-0 flex-1"
          maxLength={200}
          value={value}
          placeholder={t('attendance.remarkPlaceholder')}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onSave(value)
            }
            if (e.key === 'Escape') {
              e.preventDefault()
              onClose()
            }
          }}
        />
        <Button size="sm" className="!min-h-10 shrink-0 !px-3" onClick={() => onSave(value)}>
          {t('common.save')}
        </Button>
      </div>
    </div>
  )
}
