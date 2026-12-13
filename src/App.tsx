import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { ProtectedLayout } from './components/ProtectedLayout'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import { LocaleProvider } from './i18n/LocaleContext'
import { AttendancePage } from './pages/AttendancePage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { ReportPage } from './pages/ReportPage'
import { StudentsPage } from './pages/StudentsPage'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/attendance', element: <AttendancePage /> },
      { path: '/students', element: <StudentsPage /> },
      { path: '/report', element: <ReportPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return (
    <LocaleProvider>
      <AuthProvider>
        <ToastProvider>
          <div className="flex h-full min-h-0 flex-1 flex-col">
            <RouterProvider router={router} />
          </div>
        </ToastProvider>
      </AuthProvider>
    </LocaleProvider>
  )
}
