export interface PhotoItem {
  id: string
  name: string
  caption: string
  createdAt: number
  width: number
  height: number
  url: string
  isDemo?: boolean
}

export interface StoredPhoto {
  id: string
  name: string
  caption: string
  createdAt: number
  width: number
  height: number
  blob: Blob
}

export interface BookMeta {
  title: string
  createdAt: number
  order: string[]
  hasOwnPhotos: boolean
}

export interface ToastMessage {
  id: number
  text: string
  tone: 'ok' | 'info' | 'error'
}
