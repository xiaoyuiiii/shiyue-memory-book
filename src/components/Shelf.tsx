import type { CSSProperties } from 'react'
import { BookOpen, Plus } from 'lucide-react'
import { SHELF_CAPACITY } from '../data/shelf'
import type { AlbumRecord, AlbumTheme } from '../types'
import { Sunburst } from './Ornaments'
import SoundToggle from './SoundToggle'

interface ShelfProps {
  albums: AlbumRecord[]
  pullingId: string | null
  onOpenAlbum: (id: string) => void
  onCreateAlbum: () => void
}

interface ShelfBookProps {
  album: AlbumRecord
  ordinal: number
  pulling: boolean
  dimmed: boolean
  onOpen: () => void
}

function ShelfBook({ album, ordinal, pulling, dimmed, onOpen }: ShelfBookProps) {
  const titleLength = [...album.title].length
  const lengthScale = titleLength > 14 ? 0.58 : titleLength > 10 ? 0.67 : titleLength > 7 ? 0.78 : titleLength > 5 ? 0.9 : 1
  const baseFont = 17.4 + Math.max(0, album.spineWidth - 44) * 0.185
  const style = {
    '--book-w': `${album.spineWidth}px`,
    '--book-h': `${album.spineHeight}px`,
    '--title-size': `${(baseFont * lengthScale).toFixed(2)}px`,
  } as CSSProperties
  const styleClass = `spine-style-${album.spineStyle}`
  const themeClass = `theme-${album.theme as AlbumTheme}`

  return (
    <button
      type="button"
      className={`shelf-book ${themeClass} ${styleClass} ${pulling ? 'is-pulling' : ''} ${dimmed ? 'is-dimmed' : ''}`}
      style={style}
      onClick={onOpen}
      aria-label={`从书架上取下《${album.title}》`}
      title={`取下《${album.title}》`}
      disabled={dimmed}
    >
      <span className="book-top-pages" aria-hidden="true" />
      <span className="book-side-pages" aria-hidden="true" />
      <span className="book-spine">
        <span className="spine-band spine-band-top" aria-hidden="true" />
        <span className="spine-band spine-band-bottom" aria-hidden="true" />
        <span className="spine-top">
          {album.spineStyle === 1 && <Sunburst className="spine-sun" />}
          {album.spineStyle === 2 && (
            <span className="spine-vintage">
              <i />
              <b>◆</b>
              <i />
            </span>
          )}
          {album.spineStyle === 3 && <span className="spine-no">N° {String(ordinal).padStart(2, '0')}</span>}
          {album.spineStyle === 0 && (
            <span className="spine-classic">
              <i />
              <b>✦</b>
              <i />
            </span>
          )}
        </span>
        <span className={`spine-title ${titleLength > 10 ? 'is-long' : ''}`}>
          <span>{album.title}</span>
        </span>
        <span className="spine-bottom">
          {album.spineStyle === 1 ? (
            <span className="spine-bottom-star">✦</span>
          ) : album.spineStyle === 2 ? (
            <span className="spine-imprint">拾页藏书</span>
          ) : album.spineStyle === 3 ? (
            <span className="spine-imprint-mini">拾页</span>
          ) : (
            <span className="spine-imprint">PICK · {String(ordinal).padStart(2, '0')}</span>
          )}
        </span>
        <span className="spine-glint" aria-hidden="true" />
      </span>
    </button>
  )
}

export default function Shelf({ albums, pullingId, onOpenAlbum, onCreateAlbum }: ShelfProps) {
  const rows: AlbumRecord[][] = []
  for (let index = 0; index < albums.length; index += SHELF_CAPACITY) {
    rows.push(albums.slice(index, index + SHELF_CAPACITY))
  }

  return (
    <div className={`shelf-app ${pullingId ? 'has-pulling' : ''}`}>
      <div className="shelf-room" aria-hidden="true">
        <div className="shelf-lamp" />
        <div className="shelf-wall-grain" />
        <div className="shelf-room-vignette" />
        <span className="shelf-dust dust-a" />
        <span className="shelf-dust dust-b" />
        <span className="shelf-dust dust-c" />
        <span className="shelf-dust dust-d" />
      </div>

      <header className="shelf-topbar">
        <div className="shelf-brand">
          <span className="shelf-brand-mark" aria-hidden="true">
            <BookOpen size={21} strokeWidth={1.5} />
          </span>
          <span className="shelf-brand-words">
            <span className="shelf-brand-name">拾页</span>
            <span className="shelf-brand-sub">PRIVATE LIBRARY</span>
          </span>
        </div>

        <div className="shelf-heading">
          <span className="shelf-heading-rule" />
          <div>
            <h1>我的木书架</h1>
            <p>MY LITTLE LIBRARY</p>
          </div>
          <span className="shelf-heading-rule reversed" />
        </div>

        <div className="shelf-actions">
          <span className="shelf-count">藏书 {albums.length} 册</span>
          <button type="button" className="shelf-new-button" onClick={onCreateAlbum}>
            <Plus size={17} strokeWidth={2} aria-hidden="true" />
            <span>新建相册</span>
          </button>
        </div>
      </header>

      <main className="shelf-main">
        <div className="bookcase">
          <div className="bookcase-crown" aria-hidden="true">
            <span className="crown-moulding crown-top" />
            <span className="crown-fillet" />
            <span className="crown-moulding crown-low" />
            <span className="crown-carving">✦</span>
          </div>

          <div className="bookcase-frame">
            <div className="bookcase-rows">
              {rows.map((row, rowIndex) => (
                <section className="shelf-bay" key={`shelf-row-${rowIndex}`} aria-label={`书架第 ${rowIndex + 1} 层`}>
                  <div className="shelf-back-inner" aria-hidden="true" />
                  <div className="shelf-books">
                    {row.map((album, columnIndex) => {
                      const ordinal = rowIndex * SHELF_CAPACITY + columnIndex + 1
                      const pulling = pullingId === album.id
                      return (
                        <ShelfBook
                          key={album.id}
                          album={album}
                          ordinal={ordinal}
                          pulling={pulling}
                          dimmed={Boolean(pullingId) && !pulling}
                          onOpen={() => {
                            if (!pullingId) onOpenAlbum(album.id)
                          }}
                        />
                      )
                    })}
                  </div>
                  <div className="shelf-plank" aria-hidden="true">
                    <span className="plank-lip" />
                    <span className="plank-shadow" />
                  </div>
                </section>
              ))}
            </div>
          </div>

          <div className="bookcase-base" aria-hidden="true">
            <span className="base-moulding base-high" />
            <span className="base-plinth" />
            <span className="base-foot" />
          </div>
        </div>
      </main>

      <footer className="shelf-footer">
        <span className="shelf-footer-line" />
        <span className="shelf-footer-mark">✦</span>
        <span>取下一本书，翻开只属于它的记忆</span>
        <span className="shelf-footer-mark">✦</span>
        <span className="shelf-footer-line" />
      </footer>
      <SoundToggle className="shelf-sound-toggle" />
    </div>
  )
}
