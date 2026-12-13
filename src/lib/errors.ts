import type { MessageKey } from '../i18n/locales/en'
import { en } from '../i18n/locales/en'

type Translate = (key: MessageKey) => string

const CODE_KEYS: Record<string, MessageKey> = {
  'auth/invalid-email': 'errors.invalidEmail',
  'auth/user-disabled': 'errors.userDisabled',
  'auth/user-not-found': 'errors.badCredentials',
  'auth/wrong-password': 'errors.badCredentials',
  'auth/invalid-credential': 'errors.badCredentials',
  'auth/too-many-requests': 'errors.tooManyAttempts',
  'auth/network-request-failed': 'errors.network',
  'permission-denied': 'errors.permissionDenied',
  'storage/unauthorized': 'errors.permissionDenied',
  unavailable: 'errors.unavailable',
  'storage/unknown': 'errors.storageNotReady',
  'storage/object-not-found': 'errors.storageNotReady',
}

export function friendlyError(
  err: unknown,
  t: Translate = (key) => en[key],
  fallbackKey: MessageKey = 'errors.generic',
): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = String((err as { code?: string }).code ?? '')
    const key = CODE_KEYS[code]
    if (key) return t(key)
  }
  if (err instanceof Error && err.message) {
    const msg = err.message
    if (/404|ACCESS_BUCKET|could not access bucket|not found/i.test(msg)) {
      return t('errors.storageBucketMissing')
    }
    return msg
  }
  return t(fallbackKey)
}
