/** 256px + higher JPEG quality — clearer for ID, still tiny vs Firestore 1 MB limit. */
const MAX_EDGE = 256
const JPEG_QUALITY = 0.88
const MAX_INPUT_BYTES = 8 * 1024 * 1024
/** Soft cap (~80 KB encoded) — safe for student docs. */
const MAX_DATA_URL_CHARS = 110_000

/**
 * Build a clear square JPEG data-URL avatar for Firestore (no Storage / Blaze).
 */
export async function makeStudentAvatarDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image is too large (max 8 MB)')
  }

  const bitmap = await createImageBitmap(file)
  try {
    const side = Math.min(bitmap.width, bitmap.height)
    const sx = Math.floor((bitmap.width - side) / 2)
    const sy = Math.floor((bitmap.height - side) / 2)

    const canvas = document.createElement('canvas')
    canvas.width = MAX_EDGE
    canvas.height = MAX_EDGE
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Could not process image')

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, MAX_EDGE, MAX_EDGE)

    let quality = JPEG_QUALITY
    let dataUrl = canvas.toDataURL('image/jpeg', quality)
    while (dataUrl.length > MAX_DATA_URL_CHARS && quality > 0.55) {
      quality -= 0.05
      dataUrl = canvas.toDataURL('image/jpeg', quality)
    }
    if (dataUrl.length > MAX_DATA_URL_CHARS) {
      throw new Error('Photo is still too large after compress. Try another image.')
    }
    return dataUrl
  } finally {
    bitmap.close()
  }
}
