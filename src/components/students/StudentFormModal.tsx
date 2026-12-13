import { useLocale } from '../../i18n/LocaleContext'
import { Modal } from '../../ui/Modal'
import type { Student, StudentInput } from '../../types'
import { StudentFormFields } from './StudentFormFields'

export function StudentFormModal({
  open,
  editing,
  submitting,
  onClose,
  onSubmit,
}: {
  open: boolean
  editing: Student | null
  submitting: boolean
  onClose: () => void
  onSubmit: (
    data: StudentInput,
    photo?: { file?: File | null; remove?: boolean },
  ) => void
}) {
  const { t } = useLocale()

  return (
    <Modal
      open={open}
      title={editing ? t('students.formEditTitle') : t('students.formAddTitle')}
      wide
      onClose={() => {
        if (submitting) return
        onClose()
      }}
    >
      <StudentFormFields
        key={editing?.id ?? 'new'}
        initial={editing}
        submitting={submitting}
        onCancel={() => {
          if (submitting) return
          onClose()
        }}
        onSubmit={onSubmit}
      />
    </Modal>
  )
}