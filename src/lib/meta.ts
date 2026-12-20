import type { BookMeta } from '../types'

const META_KEY = 'shiyue-memory-book.meta.v1'
export const DEFAULT_TITLE = '我的时光相册'

export function loadMeta(): BookMeta {
  const fallback: BookMeta = {
    title: DEFAULT_TITLE,
    createdAt: Date.now(),
    order: [],
    hasOwnPhotos: false,
  }
  try {
    const raw = window.localStorage.getItem(META_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<BookMeta>
    return {
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title : DEFAULT_TITLE,
      createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : fallback.createdAt,
      order: Array.isArray(parsed.order) ? parsed.order.filter((id): id is string => typeof id === 'string') : [],
      hasOwnPhotos: Boolean(parsed.hasOwnPhotos),
    }
  } catch {
    return fallback
  }
}

export function saveMeta(meta: BookMeta): void {
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify(meta))
  } catch {
    // The session keeps working even when storage is unavailable.
  }
}
