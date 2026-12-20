import { useEffect, useRef, useState } from 'react'
import Reader from './Reader'
import Shelf from './components/Shelf'
import { createSeedLibrary, designNewAlbum, getDemoPhotosForAlbum } from './data/shelf'
import { readAllPhotos, writePhotos } from './lib/db'
import { loadLegacyMeta, loadStoredLibrary, saveLibrary } from './lib/meta'
import { playBookPlace, playBookPull } from './lib/sound'
import type { AlbumRecord } from './types'

const PULL_OUT_MS = 520

export default function App() {
  const [library, setLibrary] = useState<AlbumRecord[] | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [pullingId, setPullingId] = useState<string | null>(null)
  const openTimer = useRef<number | null>(null)

  // Open the library once, turning a single book from the old version into the first album on the shelf.
  useEffect(() => {
    let cancelled = false

    const boot = async () => {
      const stored = loadStoredLibrary()
      let albums: AlbumRecord[]
      try {
        const records = await readAllPhotos()
        if (stored) {
          albums = stored
          const unassigned = records.filter((record) => !record.albumId)
          if (unassigned.length > 0) {
            const target = albums[0]?.id ?? 'main'
            await writePhotos(unassigned.map((record) => ({ ...record, albumId: target })))
          }
        } else {
          albums = createSeedLibrary()
          const legacy = loadLegacyMeta()
          const legacyIds = records.filter((record) => !record.albumId)
          if (legacy || legacyIds.length > 0) {
            albums[0] = {
              ...albums[0],
              title: legacy?.title ?? albums[0].title,
              createdAt: legacy?.createdAt ?? albums[0].createdAt,
              order: legacy?.order?.length ? legacy.order : legacyIds.map((record) => record.id),
              hasOwnPhotos: Boolean(legacy?.hasOwnPhotos || legacyIds.length > 0),
            }
          }
          if (legacyIds.length > 0) {
            await writePhotos(legacyIds.map((record) => ({ ...record, albumId: albums[0].id })))
          }
          saveLibrary(albums)
        }
      } catch {
        albums = stored ?? createSeedLibrary()
        if (!stored) saveLibrary(albums)
      }
      if (!cancelled) setLibrary(albums)
    }

    void boot()
    return () => {
      cancelled = true
      if (openTimer.current) window.clearTimeout(openTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!library) return
    saveLibrary(library)
    if (!activeId) document.title = '拾页 · 我的木书架'
  }, [library, activeId])

  const handleOpenAlbum = (id: string) => {
    if (pullingId || activeId) return
    playBookPull()
    setPullingId(id)
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    openTimer.current = window.setTimeout(() => {
      setActiveId(id)
      setPullingId(null)
      openTimer.current = null
    }, reduced ? 30 : PULL_OUT_MS)
  }

  const handleUpdateActiveAlbum = (updater: (album: AlbumRecord) => AlbumRecord) => {
    setLibrary((current) => (current ? current.map((album) => (album.id === activeId ? updater(album) : album)) : current))
  }

  const handleBackToShelf = () => {
    playBookPlace()
    setActiveId(null)
  }

  const handleCreateAlbum = () => {
    if (!library || pullingId || activeId) return
    let number = 1
    let title = '新相册'
    while (library.some((album) => album.title === title)) {
      number += 1
      title = `新相册${number}`
    }
    const id = crypto.randomUUID ? crypto.randomUUID() : `album-${Date.now()}-${Math.random().toString(16).slice(2)}`
    const album: AlbumRecord = {
      id,
      title,
      createdAt: Date.now(),
      order: [],
      hasOwnPhotos: false,
      ...designNewAlbum(id, library.length),
    }
    setLibrary([...library, album])
    setActiveId(id)
  }

  if (!library) {
    return (
      <div className="shelf-boot">
        <span className="shelf-boot-mark">拾</span>
        <p>正在打开书房…</p>
      </div>
    )
  }

  const activeAlbum = activeId ? library.find((album) => album.id === activeId) : undefined
  if (activeAlbum) {
    return (
      <Reader
        key={activeAlbum.id}
        album={activeAlbum}
        demoPhotos={getDemoPhotosForAlbum(activeAlbum.id)}
        startOpen
        onUpdateAlbum={handleUpdateActiveAlbum}
        onBack={handleBackToShelf}
      />
    )
  }

  return (
    <Shelf
      albums={library}
      pullingId={pullingId}
      onOpenAlbum={handleOpenAlbum}
      onCreateAlbum={handleCreateAlbum}
    />
  )
}
