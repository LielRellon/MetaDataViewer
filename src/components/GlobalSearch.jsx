import { useState, useMemo, useDeferredValue } from 'react'
import useStore from '../store/useStore'
import HighlightedText from './HighlightedText'

const MAX_RESULTS = 500

function snippet(text, query, ctx = 30) {
  if (!text) return ''
  const lower = text.toLowerCase()
  const q = query.toLowerCase()
  const idx = lower.indexOf(q)
  if (idx < 0) return text.slice(0, 80)
  const start = Math.max(0, idx - ctx)
  const end = Math.min(text.length, idx + q.length + ctx)
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
}

function fmtDate(ms) {
  if (!ms) return ''
  const d = new Date(ms)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' })
}

export default function GlobalSearch({ onClose }) {
  const conversations = useStore(s => s.conversations)
  const globalSearch = useStore(s => s.globalSearch)
  const setGlobalSearch = useStore(s => s.setGlobalSearch)
  const openSearchResult = useStore(s => s.openSearchResult)
  const selectedId = useStore(s => s.selectedId)

  const [input, setInput] = useState(globalSearch)
  const query = useDeferredValue(input)

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    const out = []
    outer:
    for (const conv of conversations) {
      for (let i = 0; i < conv.messages.length; i++) {
        const m = conv.messages[i]
        if (m.content && m.content.toLowerCase().includes(q)) {
          out.push({
            convId: conv.id,
            convTitle: conv.title,
            platform: conv.platform,
            sender: m.senderName,
            content: m.content,
            timestampMs: m.timestampMs,
          })
          if (out.length >= MAX_RESULTS) break outer
        }
      }
    }
    return out
  }, [conversations, query])

  function handleSubmit(e) {
    e.preventDefault()
    setGlobalSearch(input)
  }

  function handleResultClick(r) {
    setGlobalSearch(query)
    openSearchResult(r.convId, query, r.timestampMs)
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <form onSubmit={handleSubmit} className="px-3 py-2 border-b border-gray-200 dark:border-gray-800 flex gap-2 flex-shrink-0">
        <div className="relative flex-1">
          <svg
            className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            autoFocus
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Search all messages..."
            className="w-full text-xs pl-6 pr-2 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-2 py-1 text-[11px] text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        >
          Close
        </button>
      </form>

      <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500 flex-shrink-0">
        {query.trim()
          ? `${results.length}${results.length >= MAX_RESULTS ? '+' : ''} results`
          : 'Type to search across all conversations'}
      </div>

      <div className="flex-1 overflow-y-auto">
        {results.map((r, i) => (
          <button
            key={`${r.convId}:${r.timestampMs}:${i}`}
            onClick={() => handleResultClick(r)}
            className={[
              'w-full text-left px-3 py-2 border-b border-gray-100 dark:border-gray-900 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors',
              selectedId === r.convId ? 'bg-blue-50/50 dark:bg-blue-950/20' : '',
            ].join(' ')}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                {r.convTitle}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0 tabular-nums">
                {fmtDate(r.timestampMs)}
              </span>
            </div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              <span className="font-medium">{r.sender}: </span>
              <HighlightedText text={snippet(r.content, query)} query={query} />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
