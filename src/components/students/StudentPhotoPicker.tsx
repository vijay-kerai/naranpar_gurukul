import { Camera, ImageIcon, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { createPortal } from 'react-dom'
import { useLocale } from '../../i18n/LocaleContext'
import { StudentAvatar } from './StudentAvatar'
import { Button } from '../../ui/Button'

function prefersNativeCameraCapture() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(max-width: 767px)').matches
  )
}

function dataUrlToFile(dataUrl: string, name: string): File {
  const [header, data] = dataUrl.split(',')
  const mime = /data:(.*?);/.exec(header)?.[1] ?? 'image/jpeg'
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new File([bytes], name, { type: mime })
}

export function StudentPhotoPicker({
  name,
  existingUrl,
  photoPreview,
  removePhoto,
  onPickFile,
  onRemove,
}: {
  name: string
  existingUrl?: string | null
  photoPreview: string | null
  removePhoto: boolean
  onPickFile: (file: File) => void
  onRemove: () => void
}) {
  const { t } = useLocale()
  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [webcamOpen, setWebcamOpen] = useState(false)
  const [webcamError, setWebcamError] = useState<string | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)

  const shownUrl = photoPreview || (!removePhoto ? existingUrl : '') || null
  const hasPhoto = Boolean(shownUrl)

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((tr) => tr.stop())
    }
  }, [stream])

  useEffect(() => {
    const video = videoRef.current
    if (!webcamOpen || !stream || !video || webcamError) return
    video.srcObject = stream
    void video.play()
    return () => {
      video.srcObject = null
    }
  }, [webcamOpen, stream, webcamError])

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    onPickFile(file)
  }

  async function openCamera() {
    if (prefersNativeCameraCapture()) {
      cameraRef.current?.click()
      return
    }
    setWebcamError(null)
    setWebcamOpen(true)
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setWebcamError(t('students.photoCameraUnsupported'))
        return
      }
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      setStream((prev) => {
        prev?.getTracks().forEach((tr) => tr.stop())
        return next
      })
    } catch {
      setWebcamError(t('students.photoCameraPermission'))
    }
  }

  function closeWebcam() {
    setStream((prev) => {
      prev?.getTracks().forEach((tr) => tr.stop())
      return null
    })
    setWebcamOpen(false)
    setWebcamError(null)
  }

  function snapWebcam() {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas')
    const side = Math.min(video.videoWidth, video.videoHeight)
    const sx = Math.floor((video.videoWidth - side) / 2)
    const sy = Math.floor((video.videoHeight - side) / 2)
    canvas.width = side
    canvas.height = side
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, sx, sy, side, side, 0, 0, side, side)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
    onPickFile(dataUrlToFile(dataUrl, `camera-${Date.now()}.jpg`))
    closeWebcam()
  }

  return (
    <section className="flex items-center gap-4">
      <button
        type="button"
        className="relative shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        onClick={() => galleryRef.current?.click()}
        aria-label={t('students.photoChooseAria')}
      >
        <StudentAvatar
          name={name || t('students.photoFallbackName')}
          photoUrl={shownUrl}
          size="xl"
        />
        <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border border-white bg-brand text-white shadow">
          <Camera className="h-3.5 w-3.5" />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{t('students.photo')}</p>
        <p className="mt-0.5 text-xs text-ink-muted">{t('students.photoHint')}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => void openCamera()}>
            <Camera className="h-3.5 w-3.5" />
            {t('students.photoCamera')}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => galleryRef.current?.click()}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            {t('students.photoGallery')}
          </Button>
          {hasPhoto ? (
            <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
              <Trash2 className="h-3.5 w-3.5" />
              {t('students.photoRemove')}
            </Button>
          ) : null}
        </div>
      </div>

      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {webcamOpen
        ? createPortal(
            <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/50 p-4">
              <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-card">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="text-sm font-semibold text-ink">{t('students.photoTakeTitle')}</p>
                  <button
                    type="button"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-page hover:text-ink"
                    aria-label={t('students.photoCloseAria')}
                    onClick={closeWebcam}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-3 p-4">
                  {webcamError ? (
                    <p className="text-sm text-absent">{webcamError}</p>
                  ) : (
                    <video
                      ref={videoRef}
                      className="aspect-square w-full rounded-xl bg-ink object-cover"
                      playsInline
                      muted
                      autoPlay
                    />
                  )}
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" className="flex-1" onClick={closeWebcam}>
                      {t('students.photoCancel')}
                    </Button>
                    {!webcamError ? (
                      <Button type="button" className="flex-1" onClick={snapWebcam}>
                        {t('students.photoCapture')}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        className="flex-1"
                        onClick={() => {
                          closeWebcam()
                          galleryRef.current?.click()
                        }}
                      >
                        {t('students.photoGallery')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  )
}