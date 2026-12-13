import { useEffect, useState, type FormEvent } from 'react'
import { useLocale } from '../../i18n/LocaleContext'
import type { MessageKey } from '../../i18n/locales/en'
import { normalizeIndiaPhone, phoneValidationError } from '../../lib/phone'
import { REQUIRED_STUDENT_FIELDS, type Student, type StudentInput } from '../../types'
import { StudentPhotoPicker } from './StudentPhotoPicker'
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
  const { t } = useLocale()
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
    const fieldKeys: Record<(typeof REQUIRED_STUDENT_FIELDS)[number], MessageKey> = {
      name: 'students.formFieldFullName',
      parentPhone: 'students.formFieldPhone',
      village: 'students.formFieldVillage',
    }
    for (const field of REQUIRED_STUDENT_FIELDS) {
      if (!String(form[field] ?? '').trim()) {
        setError(t('students.formPleaseFill', { field: t(fieldKeys[field]) }))
        return
      }
    }
    const phoneErr = phoneValidationError(form.parentPhone)
    if (phoneErr) {
      setError(
        phoneErr === 'Missing phone'
          ? t('errors.missingPhone')
          : t('errors.invalidPhone'),
      )
      return
    }
    const phone = normalizeIndiaPhone(form.parentPhone)!
    const altRaw = form.parentPhoneAlt?.trim()
    let parentPhoneAlt: string | undefined
    if (altRaw) {
      const alt = normalizeIndiaPhone(altRaw)
      if (!alt) {
        setError(t('students.formInvalidAltPhone'))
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
      <StudentPhotoPicker
        name={form.name}
        existingUrl={form.photoUrl}
        photoPreview={photoPreview}
        removePhoto={removePhoto}
        onPickFile={(file) => {
          if (photoPreview?.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
          setPhotoFile(file)
          setPhotoPreview(URL.createObjectURL(file))
          setRemovePhoto(false)
        }}
        onRemove={() => {
          if (photoPreview?.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
          setPhotoFile(null)
          setPhotoPreview(null)
          setRemovePhoto(true)
        }}
      />

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">{t('students.formSectionStudent')}</h3>
        <Input
          label={t('students.formFullName')}
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('students.formStandard')}
            value={form.standard}
            placeholder={t('students.formStandardPlaceholder')}
            onChange={(e) => set('standard', e.target.value)}
          />
          <Input
            label={t('students.formRoomNo')}
            value={form.roomNo}
            onChange={(e) => set('roomNo', e.target.value)}
          />
        </div>
        <Input
          label={t('students.formRollNo')}
          value={form.rollNo ?? ''}
          onChange={(e) => set('rollNo', e.target.value)}
        />
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">{t('students.formSectionParent')}</h3>
        <Input
          label={t('students.formParentName')}
          value={form.parentName}
          onChange={(e) => set('parentName', e.target.value)}
        />
        <label className="block">
          <span className="label">{t('students.formRelation')}</span>
          <select
            className="input"
            value={form.parentRelation}
            onChange={(e) => set('parentRelation', e.target.value)}
          >
            <option value="">{t('students.formRelationSelect')}</option>
            <option value="Father">{t('students.formRelationFather')}</option>
            <option value="Mother">{t('students.formRelationMother')}</option>
            <option value="Guardian">{t('students.formRelationGuardian')}</option>
          </select>
        </label>
        <Input
          label={t('students.formParentPhone')}
          value={form.parentPhone}
          inputMode="tel"
          onChange={(e) => set('parentPhone', e.target.value)}
        />
        <Input
          label={t('students.formAlternatePhone')}
          value={form.parentPhoneAlt ?? ''}
          inputMode="tel"
          onChange={(e) => set('parentPhoneAlt', e.target.value)}
        />
        <Input
          label={t('students.formOccupation')}
          value={form.parentOccupation ?? ''}
          onChange={(e) => set('parentOccupation', e.target.value)}
        />
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-ink">{t('students.formSectionAddress')}</h3>
        <Input
          label={t('students.formVillage')}
          value={form.village}
          onChange={(e) => set('village', e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('students.formTaluka')}
            value={form.taluka ?? ''}
            onChange={(e) => set('taluka', e.target.value)}
          />
          <Input
            label={t('students.formDistrict')}
            value={form.district ?? ''}
            onChange={(e) => set('district', e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('students.formState')}
            value={form.state ?? ''}
            onChange={(e) => set('state', e.target.value)}
          />
          <Input
            label={t('students.formPincode')}
            value={form.pincode ?? ''}
            inputMode="numeric"
            onChange={(e) => set('pincode', e.target.value)}
          />
        </div>
        <label className="block">
          <span className="label">{t('students.formAddressNote')}</span>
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
          {t('students.formActiveStudent')}
        </label>
      </section>

      {error ? <p className="text-sm font-medium text-absent">{error}</p> : null}

      <div className="sticky bottom-0 flex gap-2 border-t border-line bg-white pt-3">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={onCancel}
          disabled={submitting}
        >
          {t('students.formCancel')}
        </Button>
        <Button type="submit" className="flex-1" loading={submitting}>
          {initial ? t('students.formSave') : t('students.formAdd')}
        </Button>
      </div>
    </form>
  )
}