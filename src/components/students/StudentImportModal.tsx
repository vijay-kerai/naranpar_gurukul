import { useLocale } from '../../i18n/LocaleContext'
import type { MessageKey } from '../../i18n/locales/en'
import { Button } from '../../ui/Button'
import { Modal } from '../../ui/Modal'
import type { ImportPreviewRow } from '../../services/excel'

function translateImportError(
  err: string,
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  if (err === 'Duplicate phone already in roster') return t('students.importDupRoster')
  const match = /^Duplicate phone in file \(also row (\d+)\)$/.exec(err)
  if (match) return t('students.importDupInFile', { row: match[1]! })
  if (err === 'Missing phone') return t('errors.missingPhone')
  if (err === 'Invalid phone (need 10-digit mobile)') return t('errors.invalidPhone')
  return err
}

export function StudentImportModal({
  rows,
  importing,
  onClose,
  onConfirm,
}: {
  rows: ImportPreviewRow[] | null
  importing: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const { t } = useLocale()
  const validCount = rows?.filter((r) => !r.errors.length).length ?? 0
  const errorCount = rows?.filter((r) => r.errors.length).length ?? 0
  const dupCount =
    rows?.filter((r) => r.errors.some((e) => e.toLowerCase().includes('duplicate'))).length ?? 0

  return (
    <Modal
      open={Boolean(rows)}
      title={t('students.importPreviewTitle')}
      wide
      onClose={() => !importing && onClose()}
    >
      {rows ? (
        <div className="space-y-3">
          <p className="text-sm text-ink-muted">
            {t('students.importSummary', {
              rows: rows.length,
              valid: validCount,
              errors: errorCount,
            })}
            {dupCount
              ? t('students.importDupSuffix', { count: dupCount })
              : ''}
          </p>
          {dupCount ? (
            <p className="rounded-lg bg-leave/10 px-3 py-2 text-xs font-medium text-leave">
              {t('students.importDupBanner')}
            </p>
          ) : null}
          <div className="max-h-72 overflow-auto rounded-xl border border-line">
            {rows.slice(0, 100).map((row) => (
              <div
                key={row.rowNumber}
                className="border-b border-line px-3 py-2 text-sm last:border-0"
              >
                <p className="font-medium">
                  {t('students.importRow', {
                    n: row.rowNumber,
                    name: row.data.name || t('students.importNoName'),
                  })}
                </p>
                {row.errors.length ? (
                  <p className="text-xs text-absent">
                    {row.errors.map((e) => translateImportError(e, t)).join(', ')}
                  </p>
                ) : (
                  <p className="text-xs text-ink-muted">
                    {t('students.importRowMeta', {
                      standard: row.data.standard,
                      village: row.data.village,
                      phone: row.data.parentPhone,
                    })}
                  </p>
                )}
              </div>
            ))}
            {rows.length > 100 ? (
              <p className="px-3 py-2 text-xs text-ink-muted">
                {t('students.importShowingFirst100')}
              </p>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="flex-1"
              disabled={importing}
              onClick={onClose}
            >
              {t('common.cancel')}
            </Button>
            <Button
              className="flex-1"
              loading={importing}
              disabled={!validCount}
              onClick={onConfirm}
            >
              {t('students.importConfirm', { count: validCount })}
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}