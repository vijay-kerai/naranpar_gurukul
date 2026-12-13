import { Modal } from './Modal'
import { Button } from './Button'
import type { ReactNode } from 'react'
import { useLocale } from '../i18n/LocaleContext'

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel,
  loading,
  danger,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  loading?: boolean
  danger?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  const { t } = useLocale()
  const resolvedConfirm = confirmLabel ?? t('common.confirm')
  const resolvedCancel = cancelLabel ?? t('common.cancel')

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="space-y-4">
        <div className="text-sm text-ink-muted">{children}</div>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onClose} disabled={loading}>
            {resolvedCancel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            className="flex-1"
            loading={loading}
            onClick={onConfirm}
          >
            {resolvedConfirm}
          </Button>
        </div>
      </div>
    </Modal>
  )
}