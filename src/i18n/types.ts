export type Locale = 'en' | 'gu' | 'hi'

export const LOCALES: Locale[] = ['en', 'gu', 'hi']

export const LOCALE_BCP47: Record<Locale, string> = {
  en: 'en-IN',
  gu: 'gu-IN',
  hi: 'hi-IN',
}

export const STORAGE_KEY = 'sgn-locale'
