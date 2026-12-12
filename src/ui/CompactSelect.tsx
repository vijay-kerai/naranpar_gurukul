import type { SelectHTMLAttributes } from 'react'

/** Label-free dense select for mobile filter rows. */
export function CompactSelect({
  label,
  options,
  className = '',
  ...props
}: {
  label: string
  options: { value: string; label: string }[]
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'>) {
  return (
    <select
      aria-label={label}
      className={['input !rounded-lg !px-1 !py-1.5 !text-xs', className].filter(Boolean).join(' ')}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}
