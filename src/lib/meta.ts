import type { AlbumRecord, AlbumTheme, BookMeta } from '../types'

export const DEFAULT_TITLE = '我的时光相册'
const LEGACY_META_KEY = 'shiyue-memory-book.meta.v1'
const LIBRARY_KEY = 'shiyue-memory-book.library.v2'

const THEMES: AlbumTheme[] = [
  'pine',
  'ocean',
  'wine',
  'olive',
  'cocoa',
  'slate',
  'terracotta',
  'plum',
  'amber',
  'moss',
  'rose',
  'sand',
  'indigo',
]

function isTheme(value: unknown): value is AlbumTheme {
  return typeof value === 'string' && THEMES.includes(value as AlbumTheme)
}

/** The single-book metadata used before the library update. */
export function loadLegacyMeta(): BookMeta | null {
  try {
    const raw = window.localStorage.getItem(LEGACY_META_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<BookMeta>
    return {
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title : DEFAULT_TITLE,
      createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : Date.now(),
      order: Array.isArray(parsed.order) ? parsed.order.filter((id): id is string => typeof id === 'string') : [],
      hasOwnPhotos: Boolean(parsed.hasOwnPhotos),
    }
  } catch {
    return null
  }
}

function normalizeAlbum(value: unknown, index: number): AlbumRecord | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Partial<AlbumRecord>
  if (typeof raw.id !== 'string' || typeof raw.title !== 'string' || !raw.title.trim()) return null
  return {
    id: raw.id,
    title: raw.title.trim(),
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    order: Array.isArray(raw.order) ? raw.order.filter((id): id is string => typeof id === 'string') : [],
    hasOwnPhotos: Boolean(raw.hasOwnPhotos),
    theme: isTheme(raw.theme) ? raw.theme : THEMES[index % THEMES.length],
    spineWidth: typeof raw.spineWidth === 'number' ? raw.spineWidth : 62,
    spineHeight: typeof raw.spineHeight === 'number' ? raw.spineHeight : 262,
    spineStyle: typeof raw.spineStyle === 'number' ? raw.spineStyle % 4 : 0,
  }
}

export function loadStoredLibrary(): AlbumRecord[] | null {
  try {
    const raw = window.localStorage.getItem(LIBRARY_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return null
    const albums = parsed.map(normalizeAlbum).filter((album): album is AlbumRecord => Boolean(album))
    return albums.length > 0 ? albums : null
  } catch {
    return null
  }
}

export function saveLibrary(library: AlbumRecord[]): void {
  try {
    window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(library))
  } catch {
    // The shelf keeps working in memory when browser storage is unavailable.
  }
}
