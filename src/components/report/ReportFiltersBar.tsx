import { FileSpreadsheet, MessageCircle, Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocale } from '../../i18n/LocaleContext'
import { CompactSelect } from '../../ui/CompactSelect'

export function ReportFiltersBar({
  fromDate,
  toDate,
  todayId,
  query,
  standard,
  room,
  standards,
  rooms,
  meta,
  canExport,
  onFromChange,
  onToChange,
  onQueryChange,
  onStandardChange,
  onRoomChange,
  onThisMonth,
  onExportExcel,
  onShareWhatsApp,
}: {
  fromDate: string
  toDate: string
  todayId: string
  query: string
  standard: string
  room: string
  standards: string[]
  rooms: string[]
  meta?: ReactNode
  canExport?: boolean
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
  onQueryChange: (v: string) => void
  onStandardChange: (v: string) => void
  onRoomChange: (v: string) => void
  onThisMonth: () => void
  onExportExcel?: () => void
  onShareWhatsApp?: () => void
}) {
  const { t } = useLocale()

  return (
    <div className="mb-2 rounded-xl border border-line bg-white p-1.5 shadow-card sm:mb-3 sm:rounded-2xl sm:p-2.5">
      <div className="flex flex-col gap-1 sm:hidden">
        <div className="flex items-center gap-1">
          <input
            type="date"
            aria-label={t('report.fromDateAria')}
            className="input min-w-0 flex-1 !rounded-lg !px-1.5 !py-1.5 !text-xs"
            value={fromDate}
            max={todayId}
            onChange={(e) => onFromChange(e.target.value)}
          />
          <span className="shrink-0 text-[0.65rem] font-medium text-ink-muted">{t('report.to')}</span>
          <input
            type="date"
            aria-label={t('report.toDateAria')}
            className="input min-w-0 flex-1 !rounded-lg !px-1.5 !py-1.5 !text-xs"
            value={toDate}
            max={todayId}
            onChange={(e) => onToChange(e.target.value)}
          />
          <button
            type="button"
            onClick={onThisMonth}
            className="inline-flex h-8 shrink-0 items-center rounded-lg border border-brand/25 bg-brand-light/60 px-2 text-[0.7rem] font-semibold text-brand"
          >
            {t('report.monthShort')}
          </button>
        </div>
        <div className="flex items-center gap-1">
          <span className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              aria-label={t('report.searchAria')}
              className="input !rounded-lg !py-1.5 !pl-7 !pr-2 !text-xs"
              value={query}
              placeholder={t('report.searchPlaceholderMobile')}
              onChange={(e) => onQueryChange(e.target.value)}
            />
          </span>
          <CompactSelect
            label={t('report.standard')}
            className="w-[4.5rem] shrink-0"
            value={standard}
            onChange={(e) => onStandardChange(e.target.value)}
            options={[
              { value: 'all', label: t('report.filterStd') },
              ...standards.map((s) => ({ value: s, label: s })),
            ]}
          />
          <CompactSelect
            label={t('report.room')}
            className="w-[4.75rem] shrink-0"
            value={room}
            onChange={(e) => onRoomChange(e.target.value)}
            options={[
              { value: 'all', label: t('report.filterRoom') },
              ...rooms.map((r) => ({ value: r, label: r })),
            ]}
          />
        </div>
        {(onExportExcel || onShareWhatsApp) && (
          <div className="flex items-center gap-1">
            {meta ? (
              <div className="min-w-0 flex-1 truncate text-[0.7rem] text-ink-muted">{meta}</div>
            ) : (
              <span className="flex-1" />
            )}
            {onExportExcel ? (
              <button
                type="button"
                disabled={!canExport}
                onClick={onExportExcel}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2 text-[0.7rem] font-semibold text-ink disabled:opacity-40"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                {t('report.excel')}
              </button>
            ) : null}
            {onShareWhatsApp ? (
              <button
                type="button"
                onClick={onShareWhatsApp}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2 text-[0.7rem] font-semibold text-ink"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t('report.whatsappShort')}
              </button>
            ) : null}
          </div>
        )}
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        <div className="flex shrink-0 items-center gap-1.5 rounded-xl bg-page/80 p-1">
          <input
            type="date"
            aria-label={t('report.fromDateAria')}
            className="input !w-[9.25rem] !rounded-lg !border-transparent !bg-white !px-2 !py-1.5 !text-xs shadow-sm"
            value={fromDate}
            max={todayId}
            onChange={(e) => onFromChange(e.target.value)}
          />
          <span className="text-xs font-medium text-ink-muted">{t('common.emDash')}</span>
          <input
            type="date"
            aria-label={t('report.toDateAria')}
            className="input !w-[9.25rem] !rounded-lg !border-transparent !bg-white !px-2 !py-1.5 !text-xs shadow-sm"
            value={toDate}
            max={todayId}
            onChange={(e) => onToChange(e.target.value)}
          />
          <button
            type="button"
            onClick={onThisMonth}
            className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-semibold text-brand hover:bg-brand-light"
          >
            {t('report.thisMonth')}
          </button>
        </div>

        <div className="h-7 w-px shrink-0 bg-line" aria-hidden />

        <span className="relative min-w-[10rem] max-w-md flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            aria-label={t('report.searchAria')}
            className="input w-full !rounded-lg !py-1.5 !pl-8 !pr-2 !text-xs"
            value={query}
            placeholder={t('report.searchPlaceholderDesktop')}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </span>

        <CompactSelect
          label={t('report.standard')}
          className="w-[6.5rem] shrink-0"
          value={standard}
          onChange={(e) => onStandardChange(e.target.value)}
          options={[
            { value: 'all', label: t('report.allStd') },
            ...standards.map((s) => ({ value: s, label: s })),
          ]}
        />
        <CompactSelect
          label={t('report.room')}
          className="w-[6.75rem] shrink-0"
          value={room}
          onChange={(e) => onRoomChange(e.target.value)}
          options={[
            { value: 'all', label: t('report.allRooms') },
            ...rooms.map((r) => ({ value: r, label: r })),
          ]}
        />

        <div className="ml-auto flex shrink-0 items-center gap-2 pl-1">
          {meta ? (
            <span className="hidden whitespace-nowrap text-xs text-ink-muted xl:inline">{meta}</span>
          ) : null}
          {onExportExcel ? (
            <button
              type="button"
              disabled={!canExport}
              onClick={onExportExcel}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink hover:bg-page disabled:opacity-40"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t('report.excel')}
            </button>
          ) : null}
          {onShareWhatsApp ? (
            <button
              type="button"
              onClick={onShareWhatsApp}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink hover:bg-page"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {t('report.whatsapp')}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}