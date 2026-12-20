import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Images,
  Info,
  LoaderCircle,
  Pencil,
} from 'lucide-react'
import Book, { type TurningState } from './components/Book'
import MobileBook, {
  getMobilePageCount,
  MOBILE_FLIP_MS,
  type MobileTurning,
} from './components/MobileBook'
import PhotoDrawer from './components/PhotoDrawer'
import RenameDialog from './components/RenameDialog'
import SoundToggle from './components/SoundToggle'
import { readAllPhotos, removePhoto, updatePhotoCaption, writePhotos } from './lib/db'
import { isSupportedImage, preparePhoto } from './lib/images'
import { playPageTurn } from './lib/sound'
import type { AlbumRecord, BookMeta, PhotoItem, StoredPhoto, ToastMessage } from './types'

const FLIP_MS = 960
const MOBILE_MEDIA_QUERY =
  '(max-width: 760px), (hover: none) and (pointer: coarse), (max-height: 500px) and (max-width: 950px)'
const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp,image/*'

function recordToItem(record: StoredPhoto): PhotoItem {
  return {
    id: record.id,
    name: record.name,
    caption: record.caption,
    createdAt: record.createdAt,
    width: record.width,
    height: record.height,
    url: URL.createObjectURL(record.blob),
  }
}

function progressLabel(flipped: number, leafCount: number, photoCount: number): string {
  if (flipped === 0) return '精装封面 · 等你翻开'
  if (photoCount === 0) return '空白扉页 · 等待第一张照片'
  if (flipped === 1) return `第 1 页 · 共 ${photoCount} 页`
  if (flipped >= leafCount) return `尾声 · 共 ${photoCount} 页回忆`
  return `第 ${flipped * 2 - 2}–${flipped * 2 - 1} 页 · 共 ${photoCount} 页`
}

function mobileProgressLabel(index: number, photos: PhotoItem[]): string {
  const count = photos.length
  if (index === 0) return '精装封面 · 等你翻开'
  if (count === 0) return index === 1 ? '扉页 · 藏书票' : '空白扉页 · 等待第一张照片'
  if (index === 1) return '扉页 · 藏书票'
  if (index >= 2 && index < 2 + count) return `第 ${index - 1} 页 · 共 ${count} 页回忆`
  if (count % 2 === 1 && index === 2 + count) return '后记 · 愿每一次翻页都有回响'
  return `尾声 · 共 ${count} 帧片刻`
}

interface ReaderProps {
  album: AlbumRecord
  demoPhotos: PhotoItem[]
  startOpen?: boolean
  onUpdateAlbum: (updater: (album: AlbumRecord) => AlbumRecord) => void
  onBack: () => void
}

type MetaUpdater = BookMeta | ((current: BookMeta) => BookMeta)

export default function Reader({ album, demoPhotos, startOpen = false, onUpdateAlbum, onBack }: ReaderProps) {
  const meta = album
  const setMeta = (updater: MetaUpdater) => {
    onUpdateAlbum((current) => {
      const base: BookMeta = current
      const next = typeof updater === 'function' ? updater(base) : updater
      return { ...current, ...next, id: current.id, theme: current.theme, spineWidth: current.spineWidth, spineHeight: current.spineHeight, spineStyle: current.spineStyle }
    })
  }
  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [libraryReady, setLibraryReady] = useState(false)
  const [isMobileUi, setIsMobileUi] = useState(() => window.matchMedia(MOBILE_MEDIA_QUERY).matches)
  const [flipped, setFlipped] = useState(() => (startOpen ? 1 : 0))
  const [turning, setTurning] = useState<TurningState | null>(null)
  const [mobileIndex, setMobileIndex] = useState(() => (startOpen ? 2 : 0))
  const [mobileTurning, setMobileTurning] = useState<MobileTurning | null>(null)
  const [renameOpen, setRenameOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const turnTimer = useRef<number | null>(null)
  const mobileTurnTimer = useRef<number | null>(null)
  const toastTimer = useRef<number | null>(null)
  const turningRef = useRef<TurningState | null>(null)
  const mobileTurningRef = useRef<MobileTurning | null>(null)
  const uploadLock = useRef(false)
  const dragDepth = useRef(0)

  const metaRef = useRef(meta)
  const photosRef = useRef(photos)
  metaRef.current = meta
  photosRef.current = photos

  const isDemo = photos.length === 0 && !meta.hasOwnPhotos && demoPhotos.length > 0
  const displayPhotos = photos.length > 0 ? photos : isDemo ? demoPhotos : []
  const leafCount = displayPhotos.length === 0 ? 1 : 1 + Math.ceil(displayPhotos.length / 2)
  const mobilePageCount = getMobilePageCount(displayPhotos)

  const notify = (text: string, tone: ToastMessage['tone'] = 'ok') => {
    setToast({ id: Date.now(), text, tone })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3400)
  }

  // Load the photo library once, restoring the saved page order.
  useEffect(() => {
    let cancelled = false
    readAllPhotos()
      .then((records) => {
        if (cancelled) return
        const storedMeta = metaRef.current
        const ownRecords = records.filter((record) => record.albumId === album.id)
        const byId = new Map(ownRecords.map((record) => [record.id, record]))
        const ordered: StoredPhoto[] = []
        const seen = new Set<string>()
        for (const id of storedMeta.order) {
          const record = byId.get(id)
          if (record && !seen.has(id)) {
            ordered.push(record)
            seen.add(id)
          }
        }
        const remaining = ownRecords.filter((record) => !seen.has(record.id)).sort((a, b) => a.createdAt - b.createdAt)
        ordered.push(...remaining)
        if (!cancelled) setPhotos(ordered.map(recordToItem))
      })
      .catch(() => {
        if (!cancelled) notify('照片存储暂时不可用，本次仍可浏览这本相册', 'error')
      })
      .finally(() => {
        if (!cancelled) setLibraryReady(true)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the browser tab title in sync with the album on the reading desk.
  useEffect(() => {
    document.title = `${meta.title} · 拾页`
  }, [meta.title])

  useEffect(() => {
    return () => {
      for (const photo of photosRef.current) {
        if (photo.url.startsWith('blob:')) URL.revokeObjectURL(photo.url)
      }
      if (turnTimer.current) window.clearTimeout(turnTimer.current)
      if (mobileTurnTimer.current) window.clearTimeout(mobileTurnTimer.current)
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  // Keep the spread within bounds when photos are removed.
  useEffect(() => {
    setFlipped((value) => Math.min(value, leafCount))
  }, [leafCount])

  useEffect(() => {
    setMobileIndex((value) => Math.min(value, mobilePageCount - 1))
  }, [mobilePageCount])

  useEffect(() => {
    const query = window.matchMedia(MOBILE_MEDIA_QUERY)
    const update = () => setIsMobileUi(query.matches)
    update()
    query.addEventListener?.('change', update)
    return () => query.removeEventListener?.('change', update)
  }, [])

  const clearMobileTurning = () => {
    if (mobileTurnTimer.current) {
      window.clearTimeout(mobileTurnTimer.current)
      mobileTurnTimer.current = null
    }
    mobileTurningRef.current = null
    setMobileTurning(null)
  }

  const clearTurning = () => {
    if (turnTimer.current) {
      window.clearTimeout(turnTimer.current)
      turnTimer.current = null
    }
    turningRef.current = null
    setTurning(null)
    clearMobileTurning()
  }

  const scheduleTurnEnd = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    turnTimer.current = window.setTimeout(() => {
      turningRef.current = null
      setTurning(null)
      turnTimer.current = null
    }, reduced ? 30 : FLIP_MS + 60)
  }

  const scheduleMobileTurnEnd = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    mobileTurnTimer.current = window.setTimeout(() => {
      mobileTurningRef.current = null
      setMobileTurning(null)
      mobileTurnTimer.current = null
    }, reduced ? 30 : MOBILE_FLIP_MS + 50)
  }

  const goNext = () => {
    if (turningRef.current || mobileTurningRef.current) return
    if (isMobileUi) {
      if (mobileIndex >= mobilePageCount - 1) return
      playPageTurn('next')
      const state: MobileTurning = { from: mobileIndex, to: mobileIndex + 1, dir: 'next' }
      mobileTurningRef.current = state
      setMobileTurning(state)
      setMobileIndex(mobileIndex + 1)
      scheduleMobileTurnEnd()
      return
    }
    if (flipped >= leafCount) return
    playPageTurn('next')
    const state: TurningState = { index: flipped, dir: 'next' }
    turningRef.current = state
    setTurning(state)
    setFlipped(flipped + 1)
    scheduleTurnEnd()
  }

  const goPrev = () => {
    if (turningRef.current || mobileTurningRef.current) return
    if (isMobileUi) {
      if (mobileIndex <= 0) return
      playPageTurn('prev')
      const state: MobileTurning = { from: mobileIndex, to: mobileIndex - 1, dir: 'prev' }
      mobileTurningRef.current = state
      setMobileTurning(state)
      setMobileIndex(mobileIndex - 1)
      scheduleMobileTurnEnd()
      return
    }
    if (flipped <= 0) return
    playPageTurn('prev')
    const state: TurningState = { index: flipped - 1, dir: 'prev' }
    turningRef.current = state
    setTurning(state)
    setFlipped(flipped - 1)
    scheduleTurnEnd()
  }

  useEffect(() => {
    clearTurning()
    // Only reset any in-flight turn when switching between the spread and single-page layouts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobileUi])

  const openPicker = () => {
    if (progress) return
    fileInputRef.current?.click()
  }

  const addFiles = async (incoming: File[]) => {
    if (uploadLock.current) {
      notify('稍等，正在整理上一批照片…', 'info')
      return
    }
    const readable = incoming.filter(isSupportedImage)
    const skipped = incoming.length - readable.length
    if (readable.length === 0) {
      notify('没有可读取的图片，请选择 JPG、PNG、WebP 等常见格式', 'error')
      return
    }

    uploadLock.current = true
    setProgress({ done: 0, total: readable.length })
    const prepared: StoredPhoto[] = []
    let failed = 0

    try {
      for (let index = 0; index < readable.length; index += 1) {
        setProgress({ done: index, total: readable.length })
        try {
          prepared.push({ ...(await preparePhoto(readable[index])), albumId: album.id })
        } catch {
          failed += 1
        }
        // Let the progress indicator paint between large photos.
        await new Promise((resolve) => window.setTimeout(resolve, 0))
      }

      if (prepared.length === 0) {
        notify('这些照片没能读取，换几张试试', 'error')
        return
      }

      let persisted = true
      try {
        await writePhotos(prepared)
      } catch {
        persisted = false
      }

      const newItems: PhotoItem[] = prepared.map((record) => ({
        id: record.id,
        name: record.name,
        caption: record.caption,
        createdAt: record.createdAt,
        width: record.width,
        height: record.height,
        url: URL.createObjectURL(record.blob),
      }))
      const currentPhotos = photosRef.current
      const currentMeta = metaRef.current
      const firstNewIndex = currentPhotos.length
      const firstNewLeaf = Math.floor(firstNewIndex / 2) + 1
      const targetFlip = firstNewIndex % 2 === 0 ? firstNewLeaf : firstNewLeaf + 1
      clearTurning()
      setPhotos([...currentPhotos, ...newItems])
      setMeta({
        ...currentMeta,
        hasOwnPhotos: true,
        order: [...currentMeta.order, ...prepared.map((record) => record.id)],
      })
      setFlipped(targetFlip)
      setMobileIndex(firstNewIndex + 2)
      const unread = failed + skipped
      const baseMessage = `已把 ${prepared.length} 张照片夹进书里`
      if (!persisted) notify(`${baseMessage}，但浏览器没有允许持久保存`, 'error')
      else if (unread > 0) notify(`${baseMessage}，另有 ${unread} 个文件未能读取`, 'info')
      else notify(baseMessage, 'ok')
    } finally {
      uploadLock.current = false
      setProgress(null)
    }
  }

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length > 0) void addFiles(files)
  }

  const handleDeletePhoto = async (id: string) => {
    const target = photosRef.current.find((photo) => photo.id === id)
    if (!target) return
    try {
      await removePhoto(id)
    } catch {
      notify('这张照片没能从存储中取下，请再试一次', 'error')
      return
    }
    clearTurning()
    const remaining = photosRef.current.filter((photo) => photo.id !== id)
    setPhotos(remaining)
    setMeta((current) => ({ ...current, order: current.order.filter((photoId) => photoId !== id) }))
    if (target.url.startsWith('blob:')) URL.revokeObjectURL(target.url)
    notify('已从相册里取下这张照片', 'info')
  }

  const handleRenamePhotoCaption = async (id: string, caption: string) => {
    const normalized = caption.trim().replace(/\s+/g, ' ')
    const target = photosRef.current.find((photo) => photo.id === id)
    if (!target || !normalized || target.caption === normalized) return
    try {
      await updatePhotoCaption(id, normalized)
    } catch {
      notify('这个题注没能保存，请再试一次', 'error')
      return
    }
    setPhotos((current) => current.map((photo) => (photo.id === id ? { ...photo, caption: normalized } : photo)))
    notify('照片题注已更新', 'ok')
  }

  const handleReorderPhotos = (from: number, to: number) => {
    const current = photosRef.current
    if (from === to || from < 0 || to < 0 || from >= current.length || to >= current.length) return
    clearTurning()
    const next = [...current]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    setPhotos(next)
    setMeta((metaState) => ({ ...metaState, order: next.map((photo) => photo.id) }))
  }

  const handleSaveTitle = (title: string) => {
    setRenameOpen(false)
    if (title === metaRef.current.title) return
    setMeta((current) => ({ ...current, title }))
    notify('新的书名已经印上封面', 'ok')
  }

  const hasFilePayload = (event: DragEvent<HTMLDivElement>) =>
    Array.from(event.dataTransfer.types ?? []).includes('Files')

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFilePayload(event)) return
    event.preventDefault()
    dragDepth.current += 1
    setDragActive(true)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFilePayload(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFilePayload(event)) return
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragActive(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFilePayload(event)) return
    event.preventDefault()
    dragDepth.current = 0
    setDragActive(false)
    const files = Array.from(event.dataTransfer.files ?? [])
    if (files.length > 0) void addFiles(files)
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (renameOpen) return
      const target = event.target as HTMLElement | null
      const typing =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if (typing) return
      if (event.key === 'Escape') {
        if (drawerOpen) setDrawerOpen(false)
        return
      }
      if (drawerOpen) return
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault()
        goNext()
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        goPrev()
      } else if (event.key === ' ' && !(target instanceof HTMLButtonElement)) {
        event.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const modeLabel = !libraryReady
    ? '正在翻开…'
    : isDemo
      ? '内置示例相册'
      : photos.length > 0
        ? '我的私人相册'
        : '空白相册'
  const activePosition = isMobileUi ? mobileIndex : flipped
  const activeMaximum = isMobileUi ? mobilePageCount - 1 : leafCount
  const activeBusy = isMobileUi ? Boolean(mobileTurning) : Boolean(turning)
  const fillPercent = activeMaximum > 0 ? (activePosition / activeMaximum) * 100 : 0
  const canTurnBack = activePosition > 0 && !activeBusy
  const canTurnForward = activePosition < activeMaximum && !activeBusy
  const currentProgressLabel = isMobileUi
    ? mobileProgressLabel(mobileIndex, displayPhotos)
    : progressLabel(flipped, leafCount, displayPhotos.length)

  return (
    <div
      className={`app reader-app theme-${album.theme} ${libraryReady ? 'is-ready' : ''}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="desk-scene" aria-hidden="true">
        <div className="desk-grain" />
        <div className="lamp-glow" />
        <div className="warm-bloom" />
        <div className="vignette" />
        <span className="dust dust-1" />
        <span className="dust dust-2" />
        <span className="dust dust-3" />
        <span className="dust dust-4" />
        <span className="dust dust-5" />
        <div className="desk-horizon" />
      </div>

      <header className="topbar">
        <button type="button" className="brand reader-home" title="把书放回书架" onClick={onBack}>
          <span className="brand-mark" aria-hidden="true">
            <BookOpen size={21} strokeWidth={1.5} />
          </span>
          <span className="brand-words">
            <span className="brand-name">拾页</span>
            <span className="brand-sub">MEMORY BOOK</span>
          </span>
        </button>

        <button
          type="button"
          className="title-chip"
          onClick={() => setRenameOpen(true)}
          aria-label={`当前书名：${meta.title}，点击修改`}
        >
          <span className="title-chip-label">当前书名</span>
          <span className="title-chip-value">{meta.title}</span>
          <Pencil size={13} strokeWidth={1.7} aria-hidden="true" />
        </button>

        <div className="topbar-actions">
          <SoundToggle />
          <button type="button" className="button-dark" onClick={() => setDrawerOpen(true)}>
            <Images size={17} strokeWidth={1.7} aria-hidden="true" />
            <span className="button-label">照片匣</span>
            <span className="count-badge">{displayPhotos.length}</span>
          </button>
          <button type="button" className="button-gold" onClick={openPicker} disabled={Boolean(progress)}>
            {progress ? (
              <LoaderCircle className="spin" size={17} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <ImagePlus size={17} strokeWidth={1.8} aria-hidden="true" />
            )}
            <span>{progress ? `整理中 ${progress.done}/${progress.total}` : '添加照片'}</span>
          </button>
        </div>
      </header>

      <main className={`book-stage ${isMobileUi ? 'is-mobile' : ''}`}>
        <div className={`stage-aura ${isDemo ? 'is-demo' : ''}`} aria-hidden="true" />
        {isMobileUi ? (
          <MobileBook
            title={meta.title}
            photos={displayPhotos}
            createdAt={meta.createdAt}
            index={mobileIndex}
            turning={mobileTurning}
            isDemo={isDemo}
            onRename={() => setRenameOpen(true)}
            onAddPhotos={openPicker}
            onNext={goNext}
            onPrev={goPrev}
          />
        ) : (
          <Book
            title={meta.title}
            photos={displayPhotos}
            createdAt={meta.createdAt}
            flipped={flipped}
            turning={turning}
            isDemo={isDemo}
            onRename={() => setRenameOpen(true)}
            onAddPhotos={openPicker}
            onNext={goNext}
            onPrev={goPrev}
          />
        )}
        <div className="stage-side-note left" aria-hidden="true">
          <span>SHÍ YÈ</span>
        </div>
        <div className="stage-side-note right" aria-hidden="true">
          <span>EST. {new Date(meta.createdAt).getFullYear()}</span>
        </div>
      </main>

      <footer className="bottom-dock">
        <div className="book-controls">
          <button
            type="button"
            className="nav-button"
            onClick={goPrev}
            disabled={!canTurnBack}
            aria-label="上一页"
            title="上一页（←）"
          >
            <ChevronLeft size={22} strokeWidth={1.6} />
          </button>

          <div className="progress-block">
            <div className="progress-label">
              <span className="progress-page">{currentProgressLabel}</span>
              <span className="progress-mode">{modeLabel}</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="阅读进度"
              aria-valuemin={0}
              aria-valuemax={activeMaximum}
              aria-valuenow={activePosition}
            >
              <span className="progress-fill" style={{ width: `${fillPercent}%` }} />
              <span className="progress-knob" style={{ left: `${fillPercent}%` }} />
            </div>
          </div>

          <button
            type="button"
            className="nav-button nav-primary"
            onClick={goNext}
            disabled={!canTurnForward}
            aria-label={activePosition === 0 ? '翻开这本书' : '下一页'}
            title={activePosition === 0 ? '翻开（空格 / →）' : '下一页（→）'}
          >
            <ChevronRight size={22} strokeWidth={1.6} />
          </button>
        </div>
        {isMobileUi ? (
          <p className="stage-hint mobile-hint">
            左右滑动翻页
            <i />
            轻点右页向前
            <i />
            点书名即可修改
          </p>
        ) : (
          <p className="stage-hint">
            <span className="key-hint">←</span>
            <span className="key-hint">→</span>
            翻页
            <i />
            点击左右书页或左右拖动
            <i />
            把照片拖进书里
            <i />
            点击书名即可修改
          </p>
        )}
      </footer>

      <PhotoDrawer
        open={drawerOpen}
        items={displayPhotos}
        editable={!isDemo}
        hasOwnPhotos={meta.hasOwnPhotos}
        onClose={() => setDrawerOpen(false)}
        onAddPhotos={openPicker}
        onDelete={(id) => void handleDeletePhoto(id)}
        onReorder={handleReorderPhotos}
        onRenamePhoto={(id, caption) => void handleRenamePhotoCaption(id, caption)}
      />

      {renameOpen && (
        <RenameDialog initialTitle={meta.title} onCancel={() => setRenameOpen(false)} onSave={handleSaveTitle} />
      )}

      {toast && (
        <div key={toast.id} className={`toast tone-${toast.tone}`} role="status">
          {toast.tone === 'ok' ? (
            <CheckCircle2 size={17} strokeWidth={1.8} />
          ) : toast.tone === 'error' ? (
            <AlertCircle size={17} strokeWidth={1.8} />
          ) : (
            <Info size={17} strokeWidth={1.8} />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {dragActive && (
        <div className="drop-overlay">
          <div className="drop-card">
            <span className="drop-icon">
              <ImagePlus size={32} strokeWidth={1.3} />
            </span>
            <h3>松手，把照片夹进书里</h3>
            <p>支持 JPG、PNG、WebP、GIF 等常见图片格式</p>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES}
        multiple
        hidden
        onChange={handleFileInput}
      />
    </div>
  )
}
