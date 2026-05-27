import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export default function Lightbox({ src, kind, onClose }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-6 cursor-zoom-out"
    >
      {kind === 'video' ? (
        <video
          src={src}
          controls
          autoPlay
          onClick={e => e.stopPropagation()}
          className="max-w-full max-h-full"
        />
      ) : (
        <img
          src={src}
          alt=""
          onClick={e => e.stopPropagation()}
          className="max-w-full max-h-full object-contain cursor-default"
        />
      )}

      <button
        onClick={onClose}
        title="Close (Esc)"
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>,
    document.body
  )
}
