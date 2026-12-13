const sizes = {
  sm: 'h-10 w-10 p-1.5',
  md: 'h-14 w-14 p-2',
  lg: 'h-20 w-20 p-2.5',
  xl: 'h-24 w-24 p-3',
  '2xl': 'h-28 w-28 p-3.5 sm:h-32 sm:w-32 sm:p-4',
} as const

/**
 * Round white plate with optically centered emblem (logo.png is pre-balanced).
 */
export function BrandLogo({
  size = 'md',
  alt = 'SGN',
  className = '',
}: {
  size?: keyof typeof sizes
  alt?: string
  className?: string
}) {
  return (
    <span
      className={[
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-md ring-1 ring-black/5',
        sizes[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <img
        src="/logo.png"
        alt={alt}
        className="h-full w-full object-contain"
        draggable={false}
      />
    </span>
  )
}
