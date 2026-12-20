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
  albumId?: string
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

export type AlbumTheme =
  | 'pine'
  | 'ocean'
  | 'wine'
  | 'olive'
  | 'cocoa'
  | 'slate'
  | 'terracotta'
  | 'plum'
  | 'amber'
  | 'moss'
  | 'rose'
  | 'sand'
  | 'indigo'

export interface AlbumRecord extends BookMeta {
  id: string
  theme: AlbumTheme
  /** Base spine width in shelf design units. */
  spineWidth: number
  /** Base book height in shelf design units. */
  spineHeight: number
  /** Decorative spine treatment: 0 classic, 1 sunburst, 2 vintage bands, 3 modern minimal. */
  spineStyle: number
}

export interface ToastMessage {
  id: number
  text: string
  tone: 'ok' | 'info' | 'error'
}
