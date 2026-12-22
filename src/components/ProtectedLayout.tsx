import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { AttendanceCacheProvider } from '../contexts/AttendanceCacheContext'
import { StudentsProvider, useStudentsContext } from '../contexts/StudentsContext'
import { useAuth } from '../contexts/AuthContext'
import { useLocale } from '../i18n/LocaleContext'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Skeleton } from '../ui/Skeleton'
import { BottomNav } from './layout/BottomNav'
import { OfflineBanner } from './layout/OfflineBanner'
import { Sidebar } from './layout/Sidebar'
import { InstallPrompt } from './pwa/InstallPrompt'
import { PwaUpdateToast } from './pwa/PwaUpdateToast'

function StudentsErrorBanner() {
  const { error, refresh, loading } = useStudentsContext()
  const { t } = useLocale()
  if (!error) return null
  return (
    <div className="shrink-0 border-b border-absent/20 bg-absent/5 px-4 py-2.5">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-absent">
          {t('students.bannerLoadError', { error })}
        </p>
        <Button variant="secondary" size="sm" loading={loading} onClick={() => void refresh()}>
          {t('common.retry')}
        </Button>
      </div>
    </div>
  )
}

function AuthenticatedShell({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const { logout } = useAuth()
  const { t } = useLocale()
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        onToggle={onToggle}
        onLogout={() => setLogoutOpen(true)}
      />
      <div className="app-main">
        <OfflineBanner />
        <StudentsErrorBanner />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <Outlet />
        </div>
      </div>
      <BottomNav onLogout={() => setLogoutOpen(true)} />
      <ConfirmDialog
        open={logoutOpen}
        title={t('nav.logoutTitle')}
        confirmLabel={t('nav.logoutConfirm')}
        danger
        loading={loggingOut}
        onClose={() => {
          if (!loggingOut) setLogoutOpen(false)
        }}
        onConfirm={() => {
          if (loggingOut) return
          setLoggingOut(true)
          void logout().finally(() => {
            setLoggingOut(false)
            setLogoutOpen(false)
          })
        }}
      >
        <p>{t('nav.logoutBody')}</p>
      </ConfirmDialog>
      <InstallPrompt />
      <PwaUpdateToast />
    </div>
  )
}

export function ProtectedLayout() {
  const { user, loading, configured } = useAuth()
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('sidebar-collapsed') === '1',
  )

  if (loading) {
    return (
      <div className="app-shell items-center justify-center bg-page">
        <div className="w-full max-w-sm space-y-3 p-6">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    )
  }

  if (!configured || !user) {
    return <Navigate to="/login" replace />
  }

  return (
    <StudentsProvider>
      <AttendanceCacheProvider>
        <AuthenticatedShell
          collapsed={collapsed}
          onToggle={() => {
            setCollapsed((v) => {
              const next = !v
              localStorage.setItem('sidebar-collapsed', next ? '1' : '0')
              return next
            })
          }}
        />
      </AttendanceCacheProvider>
    </StudentsProvider>
  )
}
