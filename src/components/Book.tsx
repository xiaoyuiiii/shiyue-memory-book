import { useRef, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { ImagePlus, LockKeyhole, Pencil } from 'lucide-react'
import type { PhotoItem } from '../types'
import { CornerFlourish, Flourish, Sprig, Sunburst } from './Ornaments'

export interface TurningState {
  index: number
  dir: 'next' | 'prev'
}

interface BookProps {
  title: string
  photos: PhotoItem[]
  createdAt: number
  flipped: number
  turning: TurningState | null
  isDemo: boolean
  onRename: () => void
  onAddPhotos: () => void
  onNext: () => void
  onPrev: () => void
}

interface PageProps {
  title: string
  photos: PhotoItem[]
  createdAt: number
  onAddPhotos: () => void
}

const shortDate = (timestamp: number) =>
  new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long' }).format(new Date(timestamp))

export function CoverFront({
  title,
  coverPhoto,
  onRename,
}: {
  title: string
  coverPhoto?: PhotoItem
  onRename: () => void
}) {
  const length = [...title].length
  const lengthClass = length > 16 ? 'is-very-long' : length > 9 ? 'is-long' : ''

  return (
    <div className="cover-cloth">
      <div className="cover-light" aria-hidden="true" />
      <div className="cover-border">
        <CornerFlourish className="corner corner-tl" />
        <CornerFlourish className="corner corner-tr" />
        <CornerFlourish className="corner corner-bl" />
        <CornerFlourish className="corner corner-br" />

        <div className="cover-heading">
          <Sunburst className="cover-sun" />
          <span className="cover-kicker">MEMORY BOOK</span>
        </div>

        <button
          type="button"
          className={`cover-title ${lengthClass}`}
          title="点击修改书名"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onRename()
          }}
        >
          <span>{title}</span>
          <Pencil className="cover-title-pencil" size={14} strokeWidth={1.7} aria-hidden="true" />
        </button>

        <div className="cover-arch">
          {coverPhoto ? (
            <img src={coverPhoto.url} alt="" draggable={false} />
          ) : (
            <div className="cover-arch-empty">
              <Sprig />
              <span>留白待叙</span>
            </div>
          )}
          <span className="cover-arch-rim" aria-hidden="true" />
        </div>

        <div className="cover-foot">
          <span className="cover-foot-rule" />
          <span>把日子装订成册</span>
          <span className="cover-foot-rule" />
        </div>
      </div>
      <div className="cover-hinge" aria-hidden="true" />
    </div>
  )
}

export function InsideCover({ title, count, createdAt, isDemo }: { title: string; count: number; createdAt: number; isDemo: boolean }) {
  return (
    <div className="inside-cover">
      <div className="endpaper-pattern" aria-hidden="true" />
      <div className="bookplate">
        <span className="bookplate-exlibris">EX LIBRIS</span>
        <Flourish className="bookplate-flourish" />
        <span className="bookplate-label">这本书属于</span>
        <h2 className="bookplate-title">{title}</h2>
        <p className="bookplate-line">拾起日常的微光，装订成册。</p>
        <div className="bookplate-meta">
          <span>
            {isDemo ? `示例相册 · ${count} 帧片刻` : count > 0 ? `已收藏 ${count} 帧片刻` : '等待第一帧片刻'}
          </span>
          <i />
          <span>{shortDate(createdAt)} 装订</span>
        </div>
      </div>
      <div className="inside-cover-foot">拾页 · MEMORY BOOK</div>
    </div>
  )
}

export function PhotoPage({
  photo,
  index,
  title,
  side,
}: {
  photo: PhotoItem
  index: number
  title: string
  side: 'left' | 'right'
}) {
  const dateLabel = photo.isDemo
    ? ''
    : new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(new Date(photo.createdAt))
  return (
    <div className={`page paper-page photo-page page-${side}`}>
      <div className="page-running" title={title}>
        {title}
      </div>
      <figure className="photo-figure">
        <div className="photo-mat">
          <img src={photo.url} alt={photo.caption} draggable={false} decoding="async" />
        </div>
        <figcaption className="photo-caption">
          <span className="caption-rule" aria-hidden="true" />
          <span className="caption-text">{photo.caption}</span>
          {dateLabel && <span className="caption-date">{dateLabel}</span>}
        </figcaption>
      </figure>
      <span className="page-number">{String(index + 1).padStart(2, '0')}</span>
      <span className="page-edge-mark" aria-hidden="true">
        ✦
      </span>
    </div>
  )
}

export function EndNotePage({ side }: { side: 'left' | 'right' }) {
  return (
    <div className={`page paper-page endnote-page page-${side}`}>
      <Sprig className="endnote-sprig" />
      <p className="endnote-quote">
        愿每一次翻页，
        <br />
        都与从前的自己重逢。
      </p>
      <Flourish className="endnote-flourish" />
      <span className="endnote-label">后 记</span>
    </div>
  )
}

export function EmptyPage({ onAddPhotos, touch = false }: { onAddPhotos: () => void; touch?: boolean }) {
  return (
    <div className="page paper-page empty-page page-right">
      <div className="empty-inner">
        <Sunburst className="empty-sun" />
        <span className="paper-eyebrow">THE FIRST PAGE</span>
        <h2 className="paper-heading">第一页，等你来写</h2>
        <p className="paper-copy">
          {touch ? '点「添加照片」选几张喜欢的，' : '把喜欢的照片拖进来，'}
          <br />
          让它们在这里一页页翻开。
        </p>
        <button
          type="button"
          className="paper-button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onAddPhotos()
          }}
        >
          <ImagePlus size={17} strokeWidth={1.8} />
          放入第一张照片
        </button>
        <span className="paper-privacy">
          <LockKeyhole size={12} strokeWidth={1.8} />
          照片只保存在这台设备上
        </span>
      </div>
      <span className="page-edge-mark" aria-hidden="true">
        ✦
      </span>
    </div>
  )
}

export function ClosingPage({ title, count, createdAt }: { title: string; count: number; createdAt: number }) {
  return (
    <div className="page paper-page closing-page page-right">
      <div className="closing-inner">
        <Sunburst className="closing-sun" />
        <span className="paper-eyebrow">UNTIL THE NEXT PAGE</span>
        <h2 className="paper-heading closing-heading">
          故事未完，
          <br />
          下一页留给明天。
        </h2>
        <Flourish className="closing-flourish" />
        <p className="closing-book-title">{title}</p>
        <p className="closing-meta">
          收录 {count} 帧片刻 · {new Date(createdAt).getFullYear()}
        </p>
      </div>
      <div className="closing-foot">拾页 · MEMORY BOOK</div>
      <span className="page-edge-mark" aria-hidden="true">
        ✦
      </span>
    </div>
  )
}

function SpreadBase({ title, photos, createdAt, onAddPhotos }: PageProps) {
  return (
    <div className="book-base">
      <div className="base-left" />
      <div className="base-right">
        {photos.length === 0 ? (
          <EmptyPage onAddPhotos={onAddPhotos} />
        ) : (
          <ClosingPage title={title} count={photos.length} createdAt={createdAt} />
        )}
      </div>
    </div>
  )
}

export default function Book({
  title,
  photos,
  createdAt,
  flipped,
  turning,
  isDemo,
  onRename,
  onAddPhotos,
  onNext,
  onPrev,
}: BookProps) {
  const bookRef = useRef<HTMLDivElement>(null)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const leafCount = photos.length === 0 ? 1 : 1 + Math.ceil(photos.length / 2)
  const leafIndexes = Array.from({ length: leafCount }, (_, index) => index)
  const isOpen = flipped >= 1

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    pointerStart.current = { x: event.clientX, y: event.clientY }
    suppressClick.current = false
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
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
    if (!isOpen) {
      onNext()
      return
    }
    const rect = bookRef.current?.getBoundingClientRect()
    if (!rect) return
    if (event.clientX >= rect.left + rect.width / 2) onNext()
    else onPrev()
  }

  return (
    <div className="book-perspective">
      <div
        ref={bookRef}
        className={`book ${isOpen ? 'is-open' : 'is-closed'}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStart.current = null
        }}
        onClick={handleClick}
      >
        <SpreadBase title={title} photos={photos} createdAt={createdAt} onAddPhotos={onAddPhotos} />

        <div className="closed-stack" aria-hidden="true">
          <span />
        </div>

        {leafIndexes.map((index) => {
          const isTurned = flipped > index
          const isTurning = turning?.index === index
          const zIndex = isTurning ? leafCount + 10 : isTurned ? index + 1 : leafCount - index + 1
          const style = { zIndex } as CSSProperties
          const directionClass = isTurning ? `is-turning turn-${turning?.dir}` : ''

          if (index === 0) {
            return (
              <div key="cover-leaf" className={`leaf leaf-cover ${isTurned ? 'is-flipped' : ''} ${directionClass}`} style={style}>
                <div className="leaf-face front cover-front">
                  <CoverFront title={title} coverPhoto={photos[0]} onRename={onRename} />
                </div>
                <div className="leaf-face back">
                  <InsideCover title={title} count={photos.length} createdAt={createdAt} isDemo={isDemo} />
                </div>
              </div>
            )
          }

          const frontIndex = (index - 1) * 2
          const backIndex = frontIndex + 1
          const frontPhoto = photos[frontIndex]
          const backPhoto = photos[backIndex]

          return (
            <div key={`leaf-${index}`} className={`leaf ${isTurned ? 'is-flipped' : ''} ${directionClass}`} style={style}>
              <div className="leaf-face front">
                <PhotoPage photo={frontPhoto} index={frontIndex} title={title} side="right" />
              </div>
              <div className="leaf-face back">
                {backPhoto ? (
                  <PhotoPage photo={backPhoto} index={backIndex} title={title} side="left" />
                ) : (
                  <EndNotePage side="left" />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
