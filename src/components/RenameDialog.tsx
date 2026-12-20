import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PencilLine, X } from 'lucide-react'

interface RenameDialogProps {
  initialTitle: string
  onCancel: () => void
  onSave: (title: string) => void
}

const MAX_LENGTH = 24
const SUGGESTIONS = ['我的时光相册', '把日子装订成册', '平凡日子里的光']

export default function RenameDialog({ initialTitle, onCancel, onSave }: RenameDialogProps) {
  const [value, setValue] = useState(initialTitle)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.focus()
    input.select()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onCancel])

  const trimmed = value.trim()
  const canSave = trimmed.length > 0

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (canSave) onSave(trimmed)
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <form
        className="rename-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rename-heading"
        onSubmit={submit}
      >
        <div className="rename-top">
          <span className="rename-icon" aria-hidden="true">
            <PencilLine size={19} strokeWidth={1.6} />
          </span>
          <button type="button" className="icon-button rename-close" aria-label="关闭" onClick={onCancel}>
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <h2 id="rename-heading" className="rename-heading">
          给这本相册起个名字
        </h2>
        <p className="rename-subtitle">它会以烫金的字，印在这本书的封面上。</p>

        <label className="rename-label" htmlFor="book-title-input">
          书名
        </label>
        <div className={`rename-field ${trimmed ? '' : 'is-empty'}`}>
          <input
            id="book-title-input"
            ref={inputRef}
            type="text"
            value={value}
            maxLength={MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            placeholder="写下书名…"
            onChange={(event) => setValue(event.target.value)}
          />
          <span className="rename-count" aria-hidden="true">
            {value.length}/{MAX_LENGTH}
          </span>
        </div>

        <div className="rename-suggestions">
          <span>灵感</span>
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className={`suggestion-chip ${value === suggestion ? 'is-active' : ''}`}
              onClick={() => {
                setValue(suggestion)
                inputRef.current?.focus()
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>

        <div className="rename-actions">
          <button type="button" className="button-ghost" onClick={onCancel}>
            取消
          </button>
          <button type="submit" className="button-gold" disabled={!canSave}>
            印上封面
          </button>
        </div>
      </form>
    </div>
  )
}
