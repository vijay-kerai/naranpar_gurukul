import { User } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'

const sizes = {
  sm: 'h-10 w-10 text-[0.7rem]',
  md: 'h-12 w-12 text-xs',
  lg: 'h-20 w-20 text-lg',
  xl: 'h-28 w-28 text-2xl',
} as const

const icons = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-8 w-8',
  xl: 'h-11 w-11',
} as const

export function StudentAvatar({
  name,
  photoUrl,
  size = 'md',
  preview = false,
  className = '',
}: {
  name: string
  photoUrl?: string | null
  size?: keyof typeof sizes
  /** Tap photo to open a larger identify preview. */
  preview?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const initial = (name.trim()[0] ?? '?').toUpperCase()
  const frame = `${sizes[size]} shrink-0 rounded-full object-cover ring-1 ring-line ${className}`

  const body = photoUrl ? (
    <img src={photoUrl} alt={name} className={frame} loading="lazy" decoding="async" />
  ) : (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-light font-bold text-brand ring-1 ring-brand/15 ${sizes[size]} ${className}`}
      aria-hidden
    >
      {name.trim() ? initial : <User className={icons[size]} />}
    </span>
  )

  if (!preview || !photoUrl) return body

  return (
    <>
      <button
        type="button"
        className="shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        aria-label={`View photo of ${name}`}
        onClick={(e) => {
          e.stopPropagation()
          setOpen(true)
        }}
      >
        {body}
      </button>
      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/55 p-6"
              role="dialog"
              aria-modal="true"
              aria-label={`${name} photo`}
              onClick={() => setOpen(false)}
            >
              <div
                className="w-full max-w-xs rounded-2xl bg-white p-4 shadow-card"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={photoUrl}
                  alt={name}
                  className="mx-auto aspect-square w-full rounded-xl object-cover ring-1 ring-line"
                />
                <p className="mt-3 text-center text-sm font-semibold text-ink">{name}</p>
                <button
                  type="button"
                  className="btn-secondary mt-3 w-full"
                  onClick={() => setOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
