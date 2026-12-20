import type { AlbumRecord, AlbumTheme, PhotoItem } from '../types'
import { DEMO_BY_ID } from './demo'

export const SHELF_CAPACITY = 7

interface SampleAlbumDefinition {
  id: string
  title: string
  theme: AlbumTheme
  createdAt: number
  spineWidth: number
  spineHeight: number
  spineStyle: number
  photoIds: string[]
}

const stamp = (month: number, day: number) => new Date(2026, month - 1, day, 9, 30).getTime()

/**
 * Thirteen little books make up the starting shelf. Every spine has its own
 * cloth colour, height, thickness and foil treatment. The last one is a blank
 * journal for writing a new story of your own.
 */
const SAMPLE_DEFINITIONS: SampleAlbumDefinition[] = [
  { id: 'sample-time', title: '我的时光相册', theme: 'pine', createdAt: stamp(1, 12), spineWidth: 76, spineHeight: 286, spineStyle: 0, photoIds: ['demo-01', 'demo-02', 'demo-03', 'demo-04', 'demo-05', 'demo-06'] },
  { id: 'sample-letters-sea', title: '海边的信', theme: 'ocean', createdAt: stamp(2, 14), spineWidth: 58, spineHeight: 258, spineStyle: 1, photoIds: ['demo-02', 'demo-16', 'demo-06', 'demo-15'] },
  { id: 'sample-camellia', title: '山茶与晚风', theme: 'wine', createdAt: stamp(3, 8), spineWidth: 66, spineHeight: 272, spineStyle: 2, photoIds: ['demo-05', 'demo-03', 'demo-17'] },
  { id: 'sample-slow-train', title: '慢车与群山', theme: 'olive', createdAt: stamp(4, 22), spineWidth: 52, spineHeight: 268, spineStyle: 3, photoIds: ['demo-14', 'demo-04', 'demo-08', 'demo-07'] },
  { id: 'sample-first-cup', title: '清晨第一杯', theme: 'cocoa', createdAt: stamp(5, 6), spineWidth: 62, spineHeight: 246, spineStyle: 1, photoIds: ['demo-12', 'demo-03', 'demo-09'] },
  { id: 'sample-vinyl', title: '旧唱片', theme: 'slate', createdAt: stamp(6, 18), spineWidth: 44, spineHeight: 256, spineStyle: 0, photoIds: ['demo-09', 'demo-11'] },
  { id: 'sample-far-wind', title: '远方的风', theme: 'terracotta', createdAt: stamp(7, 9), spineWidth: 72, spineHeight: 288, spineStyle: 2, photoIds: ['demo-10', 'demo-15', 'demo-04', 'demo-16'] },
  { id: 'sample-summer-glow', title: '夏夜微光', theme: 'plum', createdAt: stamp(8, 21), spineWidth: 68, spineHeight: 262, spineStyle: 3, photoIds: ['demo-11', 'demo-05', 'demo-13', 'demo-18'] },
  { id: 'sample-golden-hour', title: '金色时刻', theme: 'amber', createdAt: stamp(9, 17), spineWidth: 64, spineHeight: 270, spineStyle: 1, photoIds: ['demo-13', 'demo-18', 'demo-10', 'demo-02'] },
  { id: 'sample-moss', title: '苔痕与溪声', theme: 'moss', createdAt: stamp(10, 11), spineWidth: 60, spineHeight: 274, spineStyle: 0, photoIds: ['demo-07', 'demo-14', 'demo-04', 'demo-05'] },
  { id: 'sample-four-seasons', title: '四时小记', theme: 'rose', createdAt: stamp(11, 3), spineWidth: 78, spineHeight: 258, spineStyle: 2, photoIds: ['demo-05', 'demo-02', 'demo-12', 'demo-04', 'demo-16'] },
  { id: 'sample-blank', title: '留白的本子', theme: 'sand', createdAt: stamp(11, 28), spineWidth: 56, spineHeight: 244, spineStyle: 3, photoIds: [] },
  { id: 'sample-night-boat', title: '夜航船', theme: 'indigo', createdAt: stamp(12, 6), spineWidth: 74, spineHeight: 280, spineStyle: 1, photoIds: ['demo-02', 'demo-06', 'demo-11', 'demo-15'] },
]

const SAMPLE_TO_RECORD = (definition: SampleAlbumDefinition): AlbumRecord => ({
  id: definition.id,
  title: definition.title,
  theme: definition.theme,
  createdAt: definition.createdAt,
  spineWidth: definition.spineWidth,
  spineHeight: definition.spineHeight,
  spineStyle: definition.spineStyle,
  order: [],
  hasOwnPhotos: false,
})

export function createSeedLibrary(): AlbumRecord[] {
  return SAMPLE_DEFINITIONS.map(SAMPLE_TO_RECORD)
}

export function getDemoPhotosForAlbum(albumId: string): PhotoItem[] {
  const definition = SAMPLE_DEFINITIONS.find((item) => item.id === albumId)
  if (!definition) return []
  return definition.photoIds
    .map((id, index) => {
      const photo = DEMO_BY_ID[id]
      return photo ? { ...photo, id: `${albumId}-${photo.id}`, createdAt: index + 1 } : null
    })
    .filter((photo): photo is PhotoItem => Boolean(photo))
}

const NEW_BOOK_THEMES: AlbumTheme[] = [
  'terracotta',
  'indigo',
  'rose',
  'olive',
  'amber',
  'ocean',
  'plum',
  'moss',
  'wine',
  'cocoa',
  'slate',
  'pine',
  'sand',
]

function tinyHash(input: string): number {
  let hash = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** Choose a fresh cloth colour and a pleasing spine proportion for a new album. */
export function designNewAlbum(seed: string, titleCount = 0): Pick<AlbumRecord, 'theme' | 'spineWidth' | 'spineHeight' | 'spineStyle'> {
  const theme = NEW_BOOK_THEMES[titleCount % NEW_BOOK_THEMES.length]
  const hash = tinyHash(`${seed}-${Date.now()}-${titleCount}`)
  return {
    theme,
    spineWidth: 54 + (hash % 8),
    spineHeight: 250 + ((hash >>> 5) % 29),
    spineStyle: (hash >>> 11) % 4,
  }
}
