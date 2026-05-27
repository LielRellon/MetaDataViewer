import { useState, useRef, useEffect } from 'react'
import useStore from '../store/useStore'
import { exportText, exportHtml, exportPdf } from '../utils/export'

export default function ExportMenu({ conversation }) {
  const [open, setOpen] = useState(false)
  const selfName = useStore(s => s.selfName)
  const setError = useStore(s => s.setError)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onClick = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function run(fn) {
    setOpen(false)
    try {
      fn(conversation, selfName)
    } catch (err) {
      setError(err.message || 'Export failed')
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        title="Export conversation"
        className={[
          'p-1.5 rounded-md transition-colors',
          open
            ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800',
        ].join(' ')}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-20 w-44 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg py-1">
          <ExportOption
            label="Export as HTML"
            hint="Self-contained .html"
            onClick={() => run(exportHtml)}
          />
          <ExportOption
            label="Export as PDF"
            hint="Opens print dialog"
            onClick={() => run(exportPdf)}
          />
          <ExportOption
            label="Export as Text"
            hint="Plain .txt file"
            onClick={() => run(exportText)}
          />
        </div>
      )}
    </div>
  )
}

function ExportOption({ label, hint, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
    >
      <div className="text-xs font-medium text-gray-900 dark:text-gray-100">{label}</div>
      <div className="text-[10px] text-gray-500 dark:text-gray-400">{hint}</div>
    </button>
  )
}
