export function friendlyError(err: unknown, fallback = 'Something went wrong'): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = String((err as { code?: string }).code ?? '')
    switch (code) {
      case 'auth/invalid-email':
        return 'Enter a valid email address.'
      case 'auth/user-disabled':
        return 'This account has been disabled.'
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Incorrect email or password.'
      case 'auth/too-many-requests':
        return 'Too many attempts. Try again later.'
      case 'auth/network-request-failed':
        return 'Network error. Check your internet connection.'
      case 'permission-denied':
        return 'Permission denied. Sign in again.'
      case 'unavailable':
        return 'Service temporarily unavailable. Try again.'
      default:
        break
    }
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}
