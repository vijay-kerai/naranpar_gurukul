import { useState, type FormEvent } from 'react'
import { REQUIRED_STUDENT_FIELDS, type Student, type StudentInput } from '../../types'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'

const empty = (): StudentInput => ({
  name: '',
  standard: '',
  roomNo: '',
  rollNo: '',
  parentName: '',
  parentRelation: 'Father',
  parentPhone: '',
  parentPhoneAlt: '',
  parentOccupation: '',
  village: '',
  taluka: '',
  district: '',
  state: 'Gujarat',
  pincode: '',
  addressNote: '',
  active: true,
})

export function StudentFormFields({
  initial,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: Student | null
  submitting?: boolean
  onSubmit: (data: StudentInput) => Promise<void> | void
  onCancel: () => void
}) {
  const [form, setForm] = useState<StudentInput>(() =>
    initial
      ? {
          name: initial.name,
          standard: initial.standard,
          roomNo: initial.roomNo,
          rollNo: initial.rollNo ?? '',
          parentName: initial.parentName,
          parentRelation: initial.parentRelation,
          parentPhone: initial.parentPhone,
          parentPhoneAlt: initial.parentPhoneAlt ?? '',
          parentOccupation: initial.parentOccupation ?? '',
          village: initial.village,
          taluka: initial.taluka ?? '',
          district: initial.district ?? '',
          state: initial.state ?? 'Gujarat',
          pincode: initial.pincode ?? '',
          addressNote: initial.addressNote ?? '',
          active: initial.active,
        }
      : empty(),
  )
  const [error, setError] = useState<string | null>(null)

  function set<K extends keyof StudentInput>(key: K, value: StudentInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    for (const field of REQUIRED_STUDENT_FIELDS) {
      if (!String(form[field] ?? '').trim()) {
        setError(`Please fill ${field}`)
        return
      }
    }
    setError(null)
    await onSubmit({
      ...form,
      name: form.name.trim(),
      standard: form.standard.trim(),
      roomNo: form.roomNo.trim(),
      parentName: form.parentName.trim(),
      parentPhone: form.parentPhone.trim(),
      village: form.village.trim(),
      state: form.state?.trim() || 'Gujarat',
      active: form.active ?? true,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">Student</h3>
        <Input label="Full name *" value={form.name} onChange={(e) => set('name', e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Standard *"
            value={form.standard}
            placeholder="e.g. 6 or 7-A"
            onChange={(e) => set('standard', e.target.value)}
          />
          <Input label="Room no *" value={form.roomNo} onChange={(e) => set('roomNo', e.target.value)} />
        </div>
        <Input label="Roll no" value={form.rollNo ?? ''} onChange={(e) => set('rollNo', e.target.value)} />
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">Parent / Guardian</h3>
        <Input
          label="Parent name *"
          value={form.parentName}
          onChange={(e) => set('parentName', e.target.value)}
        />
        <label className="block">
          <span className="label">Relation *</span>
          <select
            className="input"
            value={form.parentRelation}
            onChange={(e) => set('parentRelation', e.target.value)}
          >
            <option>Father</option>
            <option>Mother</option>
            <option>Guardian</option>
          </select>
        </label>
        <Input
          label="Parent phone *"
          value={form.parentPhone}
          inputMode="tel"
          onChange={(e) => set('parentPhone', e.target.value)}
        />
        <Input
          label="Alternate phone"
          value={form.parentPhoneAlt ?? ''}
          inputMode="tel"
          onChange={(e) => set('parentPhoneAlt', e.target.value)}
        />
        <Input
          label="Occupation"
          value={form.parentOccupation ?? ''}
          onChange={(e) => set('parentOccupation', e.target.value)}
        />
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">Address</h3>
        <Input label="Village *" value={form.village} onChange={(e) => set('village', e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Taluka" value={form.taluka ?? ''} onChange={(e) => set('taluka', e.target.value)} />
          <Input
            label="District"
            value={form.district ?? ''}
            onChange={(e) => set('district', e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="State" value={form.state ?? ''} onChange={(e) => set('state', e.target.value)} />
          <Input
            label="Pincode"
            value={form.pincode ?? ''}
            inputMode="numeric"
            onChange={(e) => set('pincode', e.target.value)}
          />
        </div>
        <label className="block">
          <span className="label">Address note</span>
          <textarea
            className="input min-h-20"
            value={form.addressNote ?? ''}
            onChange={(e) => set('addressNote', e.target.value)}
          />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={form.active !== false}
            onChange={(e) => set('active', e.target.checked)}
          />
          Active student
        </label>
      </section>

      {error ? <p className="text-sm font-medium text-absent">{error}</p> : null}

      <div className="sticky bottom-0 flex gap-2 border-t border-line bg-white pt-3">
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={submitting}>
          {initial ? 'Save Student' : 'Add Student'}
        </Button>
      </div>
    </form>
  )
}
