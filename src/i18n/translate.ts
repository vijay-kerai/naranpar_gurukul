import { en, type MessageKey } from './locales/en'
import { gu } from './locales/gu'
import { hi } from './locales/hi'
import type { Locale } from './types'

const catalogs: Record<Locale, Record<MessageKey, string>> = { en, gu, hi }

export type TranslateVars = Record<string, string | number>

export function translate(
  locale: Locale,
  key: MessageKey,
  vars?: TranslateVars,
): string {
  const raw = catalogs[locale][key] ?? en[key] ?? String(key)
  if (!vars) return raw
  return raw.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`,
  )
}
