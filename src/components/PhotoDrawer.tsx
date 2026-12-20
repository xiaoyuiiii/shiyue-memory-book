import { useEffect, useRef, useState, type DragEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  ImagePlus,
  Info,
  LockKeyhole,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import type { PhotoItem } from '../types'

interface PhotoDrawerProps {
  open: boolean
  items: PhotoItem[]
  editable: boolean
  hasOwnPhotos: boolean
  onClose: () => void
  onAddPhotos: () => void
  onDelete: (id: string) => void
  onReorder: (from: number, to: number) => void
  onRenamePhoto: (id: string, caption: string) => void
}

const MIME_DRAG = 'application/x-shiyue-photo'

export default function PhotoDrawer({
  open,
  items,
  editable,
  hasOwnPhotos,
  onClose,
  onAddPhotos,
  onDelete,
  onReorder,
  onRenamePhoto,
}: PhotoDrawerProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [captionDraft, setCaptionDraft] = useState('')
  const editingIdRef = useRef<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) {
      setDraggedId(null)
      setOverId(null)
      editingIdRef.current = null
      setEditingId(null)
    }
  }, [open])

  useEffect(() => {
    if (!editingId) return
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    }, 30)
    return () => window.clearTimeout(timer)
  }, [editingId])

  const beginCaptionEdit = (photo: PhotoItem) => {
    if (!editable) return
    editingIdRef.current = photo.id
    setCaptionDraft(photo.caption)
    setEditingId(photo.id)
  }

  const finishCaptionEdit = (save: boolean) => {
    const id = editingIdRef.current
    if (!id) return
    editingIdRef.current = null
    const value = captionDraft.trim().replace(/\s+/g, ' ')
    setEditingId(null)
    if (!save || !value) return
    const photo = items.find((item) => item.id === id)
    if (photo && value !== photo.caption) onRenamePhoto(id, value)
  }

  const handleDragStart = (event: DragEvent<HTMLDivElement>, id: string) => {
    if (!editable) {
      event.preventDefault()
      return
    }
    setDraggedId(id)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData(MIME_DRAG, id)
    event.dataTransfer.setData('text/plain', id)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>, id: string) => {
    if (!draggedId) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (id !== draggedId) setOverId(id)
  }

  const finishDrag = () => {
    setDraggedId(null)
    setOverId(null)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>, targetId: string) => {
    if (!draggedId) return
    event.preventDefault()
    event.stopPropagation()
    const from = items.findIndex((item) => item.id === draggedId)
    const to = items.findIndex((item) => item.id === targetId)
    if (from >= 0 && to >= 0 && from !== to) onReorder(from, to)
    finishDrag()
  }

  const isEmptyLibrary = editable && items.length === 0
  const isDemoShelf = !editable && items.length > 0

  return (
    <>
      <div className={`drawer-scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`photo-drawer ${open ? 'is-open' : ''}`} aria-hidden={!open} aria-label="照片匣">
        <header className="drawer-header">
          <div>
            <span className="drawer-kicker">{editable ? 'YOUR PHOTO LIBRARY' : 'SAMPLE COLLECTION'}</span>
            <h2 className="drawer-title">
              照片匣
              <span className="drawer-count">{items.length}</span>
            </h2>
          </div>
          <button type="button" className="icon-button drawer-close" aria-label="关闭照片匣" onClick={onClose}>
            <X size={19} strokeWidth={1.6} />
          </button>
        </header>

        {isDemoShelf && (
          <div className="drawer-notice">
            <Info size={16} strokeWidth={1.7} />
            <div>
              <strong>现在看到的是示例相册</strong>
              <p>放入你的第一张照片后，示例会自动收起，换成只属于你的书页。</p>
            </div>
          </div>
        )}

        {editable && items.length > 0 && (
          <p className="drawer-hint">
            <GripVertical size={13} strokeWidth={1.8} />
            <span className="drawer-hint-desktop">拖动排序 · 箭头调页序 · 铅笔改题注</span>
            <span className="drawer-hint-touch">用右侧箭头调页序 · 铅笔改题注</span>
          </p>
        )}

        <div className="drawer-list">
          {items.map((photo, index) => (
            <div
              key={photo.id}
              className={[
                'drawer-item',
                draggedId === photo.id ? 'is-dragging' : '',
                overId === photo.id ? 'is-drop-target' : '',
                editingId === photo.id ? 'is-editing' : '',
                editable ? '' : 'is-readonly',
              ].join(' ')}
              draggable={editable && editingId !== photo.id}
              onDragStart={(event) => handleDragStart(event, photo.id)}
              onDragOver={(event) => handleDragOver(event, photo.id)}
              onDrop={(event) => handleDrop(event, photo.id)}
              onDragEnd={finishDrag}
            >
              {editable && (
                <span className="drawer-grip" aria-hidden="true">
                  <GripVertical size={16} strokeWidth={1.5} />
                </span>
              )}
              <div className="drawer-thumb">
                <img src={photo.url} alt="" draggable={false} />
                <span className="drawer-page-no">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="drawer-item-text">
                {editingId === photo.id ? (
                  <input
                    ref={inputRef}
                    className="drawer-caption-input"
                    type="text"
                    value={captionDraft}
                    maxLength={24}
                    placeholder="给这张照片起个名字…"
                    aria-label="照片题注"
                    spellCheck={false}
                    autoComplete="off"
                    onChange={(event) => setCaptionDraft(event.target.value)}
                    onBlur={() => finishCaptionEdit(true)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        finishCaptionEdit(true)
                      } else if (event.key === 'Escape') {
                        event.preventDefault()
                        event.stopPropagation()
                        finishCaptionEdit(false)
                      }
                    }}
                  />
                ) : (
                  <span className="drawer-item-name">{photo.caption}</span>
                )}
                <span className="drawer-item-sub">
                  {editingId === photo.id
                    ? 'Enter 保存 · Esc 取消'
                    : photo.isDemo
                      ? '示例片刻'
                      : editable
                        ? `第 ${index + 1} 页`
                        : photo.name}
                </span>
              </div>
              {editable && editingId !== photo.id && (
                <div className="drawer-item-actions">
                  <button
                    type="button"
                    className="mini-button"
                    title="往前移一页"
                    aria-label="往前移一页"
                    disabled={index === 0}
                    onClick={() => onReorder(index, index - 1)}
                  >
                    <ArrowUp size={15} strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    className="mini-button"
                    title="往后移一页"
                    aria-label="往后移一页"
                    disabled={index === items.length - 1}
                    onClick={() => onReorder(index, index + 1)}
                  >
                    <ArrowDown size={15} strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    className="mini-button mini-edit"
                    title="修改照片题注"
                    aria-label="修改照片题注"
                    onClick={() => beginCaptionEdit(photo)}
                  >
                    <Pencil size={14} strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    className="mini-button mini-danger"
                    title="从相册中取下"
                    aria-label="从相册中取下"
                    onClick={() => onDelete(photo.id)}
                  >
                    <Trash2 size={15} strokeWidth={1.7} />
                  </button>
                </div>
              )}
            </div>
          ))}

          {isEmptyLibrary && (
            <div className="drawer-empty">
              <ImagePlus size={28} strokeWidth={1.3} />
              <strong>照片匣还是空的</strong>
              <p>把照片拖到书上，或者从电脑里挑选。</p>
              <button type="button" className="button-gold small" onClick={onAddPhotos}>
                添加照片
              </button>
            </div>
          )}
        </div>

        <footer className="drawer-footer">
          {editable ? (
            <>
              <LockKeyhole size={14} strokeWidth={1.7} />
              <span>照片只保存在这台设备的浏览器里，不会上传到网络。</span>
            </>
          ) : (
            <>
              <span className="drawer-demo-dot" aria-hidden="true" />
              <span>示例照片来自 Lorem Picsum / Unsplash 摄影师。</span>
            </>
          )}
        </footer>

        {isDemoShelf && (
          <div className="drawer-cta">
            <button type="button" className="button-gold drawer-add-button" onClick={onAddPhotos}>
              <ImagePlus size={17} strokeWidth={1.8} />
              放入我的第一张照片
            </button>
          </div>
        )}

        {hasOwnPhotos && editable && items.length > 0 && (
          <div className="drawer-cta">
            <button type="button" className="drawer-secondary-add" onClick={onAddPhotos}>
              <ImagePlus size={16} strokeWidth={1.8} />
              继续添加照片
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
