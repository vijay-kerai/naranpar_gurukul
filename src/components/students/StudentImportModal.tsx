import { Button } from '../../ui/Button'
import { Modal } from '../../ui/Modal'
import type { ImportPreviewRow } from '../../services/excel'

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
  return (
    <Modal open={Boolean(rows)} title="Import preview" wide onClose={() => !importing && onClose()}>
      {rows ? (
        <div className="space-y-3">
          <p className="text-sm text-ink-muted">
            {rows.length} rows · {rows.filter((r) => !r.errors.length).length} valid ·{' '}
            {rows.filter((r) => r.errors.length).length} with errors
          </p>
          <div className="max-h-72 overflow-auto rounded-xl border border-line">
            {rows.slice(0, 100).map((row) => (
              <div
                key={row.rowNumber}
                className="border-b border-line px-3 py-2 text-sm last:border-0"
              >
                <p className="font-medium">
                  Row {row.rowNumber} · {row.data.name || '(no name)'}
                </p>
                {row.errors.length ? (
                  <p className="text-xs text-absent">{row.errors.join(', ')}</p>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Std {row.data.standard} · {row.data.village} · {row.data.parentPhone}
                  </p>
                )}
              </div>
            ))}
            {rows.length > 100 ? (
              <p className="px-3 py-2 text-xs text-ink-muted">
                Showing first 100 preview rows. All valid rows will import.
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
              Cancel
            </Button>
            <Button className="flex-1" loading={importing} onClick={onConfirm}>
              Import valid rows
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
