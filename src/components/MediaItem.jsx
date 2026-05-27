import { useState, useEffect } from 'react'
import { getMediaUrl, mediaKind } from './mediaCache'
import Lightbox from './Lightbox'

function MissingMedia({ label, name }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/5 dark:bg-white/5 text-xs">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
        <path d="M12 9v2m0 4h.01M4.93 19h14.14a2 2 0 0 0 1.74-3L13.74 4a2 2 0 0 0-3.48 0L3.2 16a2 2 0 0 0 1.73 3z" />
      </svg>
      <span className="text-gray-500 dark:text-gray-400">{label} missing from export</span>
      {name && <span className="text-gray-400 truncate">· {name}</span>}
    </div>
  )
}

function Spinner() {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-[80px] min-w-[80px]">
      <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent opacity-50" />
    </div>
  )
}

export default function MediaItem({ uri, resolveMedia, sizeClass = 'max-w-[240px] max-h-[240px]', onLightbox }) {
  const [url, setUrl] = useState(null)
  const [missing, setMissing] = useState(false)
  const { kind } = mediaKind(uri)

  useEffect(() => {
    let cancelled = false
    setUrl(null)
    setMissing(false)
    getMediaUrl(uri, resolveMedia).then(u => {
      if (cancelled) return
      if (!u) setMissing(true)
      else setUrl(u)
    }).catch(() => { if (!cancelled) setMissing(true) })
    return () => { cancelled = true }
  }, [uri, resolveMedia])

  if (missing) {
    const labels = { image: 'Image', video: 'Video', audio: 'Audio', file: 'File' }
    return <MissingMedia label={labels[kind]} name={uri.split('/').pop()} />
  }

  if (!url) {
    return (
      <div className={`rounded-lg bg-black/5 dark:bg-white/5 ${kind === 'audio' ? 'w-full' : sizeClass} ${kind === 'image' || kind === 'video' ? 'aspect-square' : ''}`}>
        <Spinner />
      </div>
    )
  }

  if (kind === 'image') {
    return (
      <button
        onClick={() => onLightbox?.({ src: url, kind: 'image' })}
        className={`block rounded-lg overflow-hidden ${sizeClass} hover:opacity-90 transition-opacity cursor-zoom-in`}
      >
        <img src={url} alt="" className="w-full h-full object-cover" loading="lazy" />
      </button>
    )
  }

  if (kind === 'video') {
    return (
      <div className={`relative rounded-lg overflow-hidden ${sizeClass}`}>
        <video
          src={url}
          controls
          preload="metadata"
          className="w-full h-full"
          onDoubleClick={() => onLightbox?.({ src: url, kind: 'video' })}
        />
      </div>
    )
  }

  if (kind === 'audio') {
    return <audio src={url} controls preload="metadata" className="w-full max-w-[280px] h-9" />
  }

  return (
    <a
      href={url}
      download={uri.split('/').pop()}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs transition-colors"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
      <span className="truncate">{uri.split('/').pop()}</span>
    </a>
  )
}

export { Lightbox }
