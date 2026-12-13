/** Strip to digits only. */
export function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, '')
}

/**
 * Normalize Indian mobile to 10 digits.
 * Accepts 10-digit, +91…, 91…, leading 0.
 * Returns null if invalid.
 */
export function normalizeIndiaPhone(phone: string): string | null {
  let d = digitsOnly(phone)
  if (d.startsWith('0') && d.length === 11) d = d.slice(1)
  if (d.startsWith('91') && d.length === 12) d = d.slice(2)
  if (d.length !== 10) return null
  if (!/^[6-9]/.test(d)) return null
  return d
}

export function phoneValidationError(phone: string): string | null {
  const trimmed = phone.trim()
  if (!trimmed) return 'Missing phone'
  if (!normalizeIndiaPhone(trimmed)) return 'Invalid phone (need 10-digit mobile)'
  return null
}

/** Build wa.me URL; uses parent number when valid, else generic share. */
export function whatsappShareUrl(phone: string | undefined | null, text: string): string {
  const encoded = encodeURIComponent(text)
  const normalized = phone ? normalizeIndiaPhone(phone) : null
  if (normalized) return `https://wa.me/91${normalized}?text=${encoded}`
  return `https://wa.me/?text=${encoded}`
}
