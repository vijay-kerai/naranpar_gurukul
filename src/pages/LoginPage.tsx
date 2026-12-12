import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { friendlyError } from '../lib/errors'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Skeleton } from '../ui/Skeleton'

export function LoginPage() {
  const { user, loading, configured, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-page">
        <div className="w-full max-w-sm space-y-3 p-6">
          <Skeleton className="mx-auto h-20 w-20 rounded-full" />
          <Skeleton className="mx-auto h-8 w-48" />
          <Skeleton className="h-40 w-full" />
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
      setError(friendlyError(err, 'Login failed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex h-full overflow-y-auto bg-page">
      <div className="m-auto w-full max-w-md px-4 py-8">
        <div className="mb-8 text-center">
          <img src="/logo.png" alt="Gurukul Naranpar" className="mx-auto h-20 w-20 object-contain" />
          <h1 className="mt-4 text-2xl font-bold text-ink">Gurukul Attendance</h1>
          <p className="mt-1 text-sm text-ink-muted">Naranpar · Staff sign in</p>
        </div>

        {!configured ? (
          <div className="card p-4 text-sm text-ink-muted">
            Firebase is not configured. Copy <code>.env.example</code> to <code>.env</code> and add
            your web config.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card space-y-3 p-5">
            <Input
              label="Email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error ? <p className="text-sm font-medium text-absent">{error}</p> : null}
            <Button type="submit" className="w-full" loading={submitting}>
              Sign In
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
