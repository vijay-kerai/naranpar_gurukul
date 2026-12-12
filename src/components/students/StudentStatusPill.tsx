export function StudentStatusPill({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-bold ${
        active ? 'bg-present/10 text-present' : 'bg-unmarked/20 text-ink-muted'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-present' : 'bg-ink-muted'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}
