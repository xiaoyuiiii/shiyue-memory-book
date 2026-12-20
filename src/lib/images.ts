import type { StoredPhoto } from '../types'

const MAX_EDGE = 1800
const OUTPUT_QUALITY = 0.88

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image could not be decoded'))
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

export function isSupportedImage(file: File): boolean {
  if (!file.type.startsWith('image/')) return false
  if (file.type === 'image/svg+xml') return false
  return true
}

function makeCaption(name: string): string {
  const base = name
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!base) return '未命名的片刻'
  if (/^(img|dsc|photo|image|pxl|screenshot|mmexport|wx[\s_-]*camera|微信图片)[\s\d_-]*$/i.test(base)) {
    return '未命名的片刻'
  }
  return base.length > 26 ? `${base.slice(0, 25)}…` : base
}

export async function preparePhoto(file: File): Promise<StoredPhoto> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await loadImage(objectUrl)
    const naturalWidth = img.naturalWidth || img.width
    const naturalHeight = img.naturalHeight || img.height
    if (!naturalWidth || !naturalHeight) throw new Error('Empty image')

    const ratio = Math.min(1, MAX_EDGE / Math.max(naturalWidth, naturalHeight))
    const width = Math.max(1, Math.round(naturalWidth * ratio))
    const height = Math.max(1, Math.round(naturalHeight * ratio))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, width, height)

    let blob = await canvasToBlob(canvas, 'image/webp', OUTPUT_QUALITY)
    if (!blob) blob = await canvasToBlob(canvas, 'image/jpeg', OUTPUT_QUALITY)
    const finalBlob = blob ?? file

    return {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: file.name || '未命名照片',
      caption: makeCaption(file.name || ''),
      createdAt: Date.now(),
      width,
      height,
      blob: finalBlob,
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
