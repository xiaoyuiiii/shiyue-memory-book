import { useRef, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import type { PhotoItem } from '../types'
import { ClosingPage, CoverFront, EmptyPage, EndNotePage, InsideCover, PhotoPage } from './Book'

export const MOBILE_FLIP_MS = 720

export interface MobileTurning {
  from: number
  to: number
  dir: 'next' | 'prev'
}

export function getMobilePageCount(photos: PhotoItem[]): number {
  if (photos.length === 0) return 3 // cover · inside cover · empty page
  return 3 + photos.length + (photos.length % 2 === 1 ? 1 : 0) // cover, inside cover, photos, optional end note, closing
}

interface MobileBookProps {
  title: string
  photos: PhotoItem[]
  createdAt: number
  index: number
  turning: MobileTurning | null
  isDemo: boolean
  onRename: () => void
  onAddPhotos: () => void
  onNext: () => void
  onPrev: () => void
}

interface MobilePage {
  key: string
  content: ReactNode
}

export default function MobileBook({
  title,
  photos,
  createdAt,
  index,
  turning,
  isDemo,
  onRename,
  onAddPhotos,
  onNext,
  onPrev,
}: MobileBookProps) {
  const bookRef = useRef<HTMLDivElement>(null)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const suppressClick = useRef(false)

  const pages: MobilePage[] = [
    {
      key: 'cover',
      content: <CoverFront title={title} coverPhoto={photos[0]} onRename={onRename} />,
    },
    {
      key: 'inside-cover',
      content: <InsideCover title={title} count={photos.length} createdAt={createdAt} isDemo={isDemo} />,
    },
  ]

  if (photos.length === 0) {
    pages.push({
      key: 'empty-page',
      content: <EmptyPage onAddPhotos={onAddPhotos} touch />,
    })
  } else {
    photos.forEach((photo, photoIndex) => {
      pages.push({
        key: `photo-${photo.id}`,
        content: (
          <PhotoPage
            photo={photo}
            index={photoIndex}
            title={title}
            side={photoIndex % 2 === 0 ? 'right' : 'left'}
          />
        ),
      })
    })
    if (photos.length % 2 === 1) {
      pages.push({
        key: 'end-note',
        content: <EndNotePage side="left" />,
      })
    }
    pages.push({
      key: 'closing-page',
      content: <ClosingPage title={title} count={photos.length} createdAt={createdAt} />,
    })
  }

  const safeIndex = Math.max(0, Math.min(index, pages.length - 1))
  const baseIndex = turning?.dir === 'prev' ? turning.from : safeIndex
  const basePage = pages[Math.max(0, Math.min(baseIndex, pages.length - 1))]
  const overlayPage = turning
    ? pages[Math.max(0, Math.min(turning.dir === 'next' ? turning.from : turning.to, pages.length - 1))]
    : null

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointerStart.current = { x: event.clientX, y: event.clientY }
    suppressClick.current = false
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      suppressClick.current = true
      if (dx < 0) onNext()
      else onPrev()
    }
  }

  const handleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    if (safeIndex === 0) {
      onNext()
      return
    }
    const rect = bookRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = (event.clientX - rect.left) / rect.width
    if (ratio < 0.36) onPrev()
    else onNext()
  }

  return (
    <div
      ref={bookRef}
      className={`mobile-book ${turning ? 'is-turning' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStart.current = null
      }}
      onClick={handleClick}
    >
      <div key={basePage.key} className={`mobile-sheet ${turning?.dir === 'prev' ? 'is-under' : 'is-current'}`}>
        {basePage.content}
      </div>
      {turning && overlayPage && (
        <div
          key={`turning-${turning.from}-${turning.to}`}
          className={`mobile-sheet is-overlay turn-${turning.dir}`}
          aria-hidden="true"
        >
          {overlayPage.content}
        </div>
      )}
    </div>
  )
}
