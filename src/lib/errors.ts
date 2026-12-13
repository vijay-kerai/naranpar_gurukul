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
      case 'storage/unauthorized':
        return 'Permission denied. Sign in again or check Storage rules.'
      case 'unavailable':
        return 'Service temporarily unavailable. Try again.'
      case 'storage/unknown':
      case 'storage/object-not-found':
        return 'Storage is not ready. In Firebase Console open Storage → Get started, then retry.'
      default:
        break
    }
  }
  if (err instanceof Error && err.message) {
    const msg = err.message
    if (/404|ACCESS_BUCKET|could not access bucket|not found/i.test(msg)) {
      return 'Storage bucket not found. Enable Storage in Firebase Console (Storage → Get started) and confirm VITE_FIREBASE_STORAGE_BUCKET matches the bucket name.'
    }
    return msg
  }
  return fallback
}
