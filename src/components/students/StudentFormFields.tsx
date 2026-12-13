import { Camera, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { normalizeIndiaPhone, phoneValidationError } from '../../lib/phone'
import { REQUIRED_STUDENT_FIELDS, type Student, type StudentInput } from '../../types'
import { StudentAvatar } from './StudentAvatar'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'

const empty = (): StudentInput => ({
  name: '',
  standard: '',
  roomNo: '',
  rollNo: '',
  parentName: '',
  parentRelation: '',
  parentPhone: '',
  parentPhoneAlt: '',
  parentOccupation: '',
  village: '',
  taluka: '',
  district: '',
  state: 'Gujarat',
  pincode: '',
  addressNote: '',
  photoUrl: '',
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
  onSubmit: (
    data: StudentInput,
    photo?: { file?: File | null; remove?: boolean },
  ) => Promise<void> | void
  onCancel: () => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [removePhoto, setRemovePhoto] = useState(false)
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
          photoUrl: initial.photoUrl ?? '',
          active: initial.active,
        }
      : empty(),
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (photoPreview?.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  function set<K extends keyof StudentInput>(key: K, value: StudentInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const labels: Record<(typeof REQUIRED_STUDENT_FIELDS)[number], string> = {
      name: 'full name',
      parentPhone: 'phone number',
      village: 'village',
    }
    for (const field of REQUIRED_STUDENT_FIELDS) {
      if (!String(form[field] ?? '').trim()) {
        setError(`Please fill ${labels[field]}`)
        return
      }
    }
    const phoneErr = phoneValidationError(form.parentPhone)
    if (phoneErr) {
      setError(phoneErr)
      return
    }
    const phone = normalizeIndiaPhone(form.parentPhone)!
    const altRaw = form.parentPhoneAlt?.trim()
    let parentPhoneAlt: string | undefined
    if (altRaw) {
      const alt = normalizeIndiaPhone(altRaw)
      if (!alt) {
        setError('Invalid alternate phone (need 10-digit mobile)')
        return
      }
      parentPhoneAlt = alt
    }
    setError(null)
    await onSubmit(
      {
        ...form,
        name: form.name.trim(),
        standard: form.standard.trim(),
        roomNo: form.roomNo.trim(),
        parentName: form.parentName.trim(),
        parentPhone: phone,
        parentPhoneAlt,
        village: form.village.trim(),
        state: form.state?.trim() || 'Gujarat',
        photoUrl: removePhoto ? '' : form.photoUrl,
        active: form.active ?? true,
      },
      {
        file: photoFile,
        remove: removePhoto,
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <section className="flex items-center gap-4">
        <button
          type="button"
          className="relative shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          onClick={() => fileRef.current?.click()}
          aria-label="Add student photo"
        >
          <StudentAvatar
            name={form.name || 'Student'}
            photoUrl={photoPreview || (!removePhoto ? form.photoUrl : '') || null}
            size="xl"
          />
          <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border border-white bg-brand text-white shadow">
            <Camera className="h-3.5 w-3.5" />
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">Photo</p>
          <p className="mt-0.5 text-xs text-ink-muted">Optional · clear face photo for identification (saved free)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              Choose
            </Button>
            {(photoPreview || (form.photoUrl && !removePhoto)) ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (photoPreview?.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
                  setPhotoFile(null)
                  setPhotoPreview(null)
                  setRemovePhoto(true)
                  if (fileRef.current) fileRef.current.value = ''
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              if (photoPreview?.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
              setPhotoFile(file)
              setPhotoPreview(URL.createObjectURL(file))
              setRemovePhoto(false)
            }}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">Student</h3>
        <Input label="Full name *" value={form.name} onChange={(e) => set('name', e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Standard"
            value={form.standard}
            placeholder="e.g. 6 or 7-A"
            onChange={(e) => set('standard', e.target.value)}
          />
          <Input label="Room no" value={form.roomNo} onChange={(e) => set('roomNo', e.target.value)} />
        </div>
        <Input label="Roll no" value={form.rollNo ?? ''} onChange={(e) => set('rollNo', e.target.value)} />
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">Parent / Guardian</h3>
        <Input
          label="Parent name"
          value={form.parentName}
          onChange={(e) => set('parentName', e.target.value)}
        />
        <label className="block">
          <span className="label">Relation</span>
          <select
            className="input"
            value={form.parentRelation}
            onChange={(e) => set('parentRelation', e.target.value)}
          >
            <option value="">Select</option>
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Guardian">Guardian</option>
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
