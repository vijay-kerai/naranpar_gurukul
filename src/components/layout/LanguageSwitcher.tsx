import { Check, ChevronDown, Languages } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocale } from '../../i18n/LocaleContext'
import type { Locale } from '../../i18n/types'

const OPTIONS: {
  id: Locale
  shortKey: 'lang.en' | 'lang.gu' | 'lang.hi'
  fullKey: 'lang.enFull' | 'lang.guFull' | 'lang.hiFull'
}[] = [
  { id: 'en', shortKey: 'lang.en', fullKey: 'lang.enFull' },
  { id: 'gu', shortKey: 'lang.gu', fullKey: 'lang.guFull' },
  { id: 'hi', shortKey: 'lang.hi', fullKey: 'lang.hiFull' },
]

export function LanguageSwitcher({
  compact = false,
  className = '',
}: {
  compact?: boolean
  className?: string
}) {
  const { locale, setLocale, t } = useLocale()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const current = OPTIONS.find((o) => o.id === locale) ?? OPTIONS[0]!

  useEffect(() => {
    if (!open) return
    function onPointerDown(e: MouseEvent | PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className={['relative shrink-0', className].filter(Boolean).join(' ')}>
      <button
        type="button"
        className={[
          'inline-flex items-center gap-1.5 rounded-xl border border-line bg-white font-semibold text-ink shadow-sm transition',
          'hover:border-brand/30 hover:bg-brand-light/40',
          open ? 'border-brand/40 bg-brand-light/50 ring-2 ring-brand/15' : '',
          compact ? 'min-h-8 px-2 text-[0.7rem]' : 'min-h-9 px-2.5 text-xs',
        ].join(' ')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t('nav.language')}
        title={t(current.fullKey)}
        onClick={() => setOpen((v) => !v)}
      >
        <Languages className={compact ? 'h-3.5 w-3.5 text-brand' : 'h-4 w-4 text-brand'} aria-hidden />
        <span className="sm:hidden">{t(current.shortKey)}</span>
        <span className="hidden max-w-[7.5rem] truncate sm:inline">{t(current.fullKey)}</span>
        <ChevronDown
          className={[
            'h-3.5 w-3.5 text-ink-muted transition-transform',
            open ? 'rotate-180' : '',
          ].join(' ')}
          aria-hidden
        />
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={t('nav.language')}
          className="absolute right-0 z-40 mt-1.5 min-w-[10.5rem] overflow-hidden rounded-xl border border-line bg-white py-1 shadow-card"
        >
          {OPTIONS.map((opt) => {
            const active = locale === opt.id
            return (
              <li key={opt.id} role="option" aria-selected={active}>
                <button
                  type="button"
                  className={[
                    'flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition',
                    active
                      ? 'bg-brand-light font-semibold text-brand'
                      : 'font-medium text-ink hover:bg-page',
                  ].join(' ')}
                  onClick={() => {
                    setLocale(opt.id)
                    setOpen(false)
                  }}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-page text-[0.65rem] font-bold text-ink-muted">
                    {t(opt.shortKey)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{t(opt.fullKey)}</span>
                  {active ? <Check className="h-4 w-4 shrink-0 text-brand" aria-hidden /> : null}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
