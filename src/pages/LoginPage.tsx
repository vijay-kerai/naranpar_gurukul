import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher'
import { useAuth } from '../contexts/AuthContext'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { useLocale } from '../i18n/LocaleContext'
import { friendlyError } from '../lib/errors'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Skeleton'

function BrandCopy({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { t } = useLocale()
  const light = tone === 'light'
  return (
    <div className={light ? 'text-center text-white' : 'text-center text-ink lg:text-left'}>
      {!light ? (
        <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-brand">
          {t('login.brandEyebrow')}
        </p>
      ) : (
        <div className="mx-auto mb-3 h-px w-10 bg-white/45" aria-hidden />
      )}
      <h1
        className={[
          'login-title text-balance',
          light
            ? 'text-[1.45rem] leading-snug sm:text-[1.65rem]'
            : 'text-[1.55rem] leading-snug sm:text-[1.85rem] lg:text-[2.05rem]',
          light ? 'text-white' : 'text-ink',
        ].join(' ')}
      >
        {t('login.brandTitle')}
      </h1>
      <p
        className={[
          'mt-2 text-sm',
          light ? 'text-white/85' : 'text-ink-muted',
        ].join(' ')}
      >
        {light ? t('login.brandLocation') : t('login.brandSubtitle')}
      </p>
    </div>
  )
}

function LoginFields({
  email,
  password,
  showPassword,
  error,
  submitting,
  onEmail,
  onPassword,
  onTogglePassword,
}: {
  email: string
  password: string
  showPassword: boolean
  error: string | null
  submitting: boolean
  onEmail: (v: string) => void
  onPassword: (v: string) => void
  onTogglePassword: () => void
}) {
  const { t } = useLocale()
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {t('login.welcomeBack')}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{t('login.signInSubtitle')}</p>
        </div>
        <LanguageSwitcher compact className="shrink-0" />
      </div>

      <div className="flex flex-col gap-4">
        <label className="block">
          <span className="label">{t('login.emailLabel')}</span>
          <span className="relative mt-0.5 block">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => onEmail(e.target.value)}
              placeholder={t('login.emailPlaceholder')}
              className="input !pl-10"
            />
          </span>
        </label>

        <label className="block">
          <span className="label">{t('login.passwordLabel')}</span>
          <span className="relative mt-0.5 block">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => onPassword(e.target.value)}
              placeholder={t('login.passwordPlaceholder')}
              className="input !pl-10 !pr-11"
            />
            <button
              type="button"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-muted hover:bg-page hover:text-ink"
              aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
              onClick={onTogglePassword}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
        </label>
      </div>

      {error ? <p className="-mt-1 text-sm font-medium text-absent">{error}</p> : null}

      <Button type="submit" className="w-full" loading={submitting}>
        {t('login.signIn')}
      </Button>
    </div>
  )
}

export function LoginPage() {
  const { user, loading, configured, login } = useAuth()
  const { t } = useLocale()
  const isDesktop = useIsDesktop()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="login-shell flex h-full items-center justify-center px-4">
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="mx-auto h-20 w-20 rounded-full" />
          <Skeleton className="mx-auto h-8 w-64" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(friendlyError(err, t, 'login.failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const fieldProps = {
    email,
    password,
    showPassword,
    error,
    submitting,
    onEmail: setEmail,
    onPassword: setPassword,
    onTogglePassword: () => setShowPassword((v) => !v),
  }

  const unconfigured = <p className="text-sm text-ink-muted">{t('login.firebaseNotConfigured')}</p>

  if (!isDesktop) {
    return (
      <div className="login-shell relative flex h-full overflow-y-auto">
        <div className="relative flex min-h-full w-full flex-col">
          <header className="login-hero-mobile relative px-6 pb-16 pt-10 text-center">
            <div className="login-hero-fade relative z-[1] flex flex-col items-center gap-4">
              <BrandLogo size="xl" alt="" className="!shadow-lg !ring-white/30" />
              <BrandCopy tone="light" />
            </div>
          </header>

          <div className="relative z-[2] -mt-10 flex flex-1 flex-col px-4 pb-6">
            <form
              onSubmit={handleSubmit}
              className="login-card-rise rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"
            >
              {configured ? <LoginFields {...fieldProps} /> : unconfigured}
            </form>
            <p className="mt-auto pt-8 text-center text-[0.65rem] text-ink-muted/80">
              {t('login.copyright')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="login-shell relative flex h-full overflow-y-auto">
      <div className="m-auto w-full max-w-5xl px-8 py-10">
        <div className="login-desk-card grid min-h-[34rem] overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-[0_20px_50px_rgba(28,25,23,0.08)] grid-cols-[1.05fr_1fr]">
          <aside className="login-hero-desk relative flex flex-col px-10 py-10 text-white">
            <div className="login-hero-fade relative z-[1] flex flex-1 flex-col items-center text-center">
              <BrandLogo size="2xl" alt="" className="!shadow-lg !ring-2 !ring-white/35" />
              <div className="mt-8 max-w-sm">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-white/80">
                  {t('login.brandEyebrow')}
                </p>
                <h1 className="login-title mt-3 text-[2rem] leading-[1.2] text-white xl:text-[2.15rem]">
                  {t('login.brandTitle')}
                </h1>
                <p className="mt-3 text-base text-white/85">{t('login.brandSubtitle')}</p>
              </div>
              <p className="mt-auto pt-10 text-xs text-white/70">{t('login.dedicatedPortal')}</p>
            </div>
          </aside>

          <div className="flex flex-col justify-center px-10 py-10">
            <form onSubmit={handleSubmit} className="login-card-rise mx-auto w-full max-w-md">
              {configured ? <LoginFields {...fieldProps} /> : unconfigured}
            </form>
          </div>
        </div>
        <p className="mt-5 text-right text-[0.7rem] text-ink-muted/80">{t('login.copyright')}</p>
      </div>
    </div>
  )
}