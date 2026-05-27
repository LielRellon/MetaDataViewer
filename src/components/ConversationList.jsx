import { useState, useMemo } from 'react'
import useStore from '../store/useStore'
import ConversationItem from './ConversationItem'

const SortNewestIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <line x1="10" y1="6" x2="21" y2="6" />
    <line x1="10" y1="12" x2="21" y2="12" />
    <line x1="10" y1="18" x2="21" y2="18" />
    <polyline points="3 8 6 5 9 8" />
    <line x1="6" y1="5" x2="6" y2="19" />
  </svg>
)

const SortAlphaIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <line x1="10" y1="6" x2="21" y2="6" />
    <line x1="10" y1="12" x2="21" y2="12" />
    <line x1="10" y1="18" x2="21" y2="18" />
    <polyline points="3 16 6 19 9 16" />
    <line x1="6" y1="5" x2="6" y2="19" />
  </svg>
)

export default function ConversationList() {
  const conversations = useStore(s => s.conversations)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')

  const filtered = useMemo(() => {
    let list = conversations
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.participants.some(p => p.toLowerCase().includes(q))
      )
    }
    if (sort === 'alpha') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title))
    }
    return list // parsers already sort by lastTimestamp desc
  }, [conversations, search, sort])

  const facebook = filtered.filter(c => c.platform === 'facebook')
  const instagram = filtered.filter(c => c.platform === 'instagram')

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-800 flex gap-2 flex-shrink-0">
        <div className="relative flex-1">
          <svg
            className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full text-xs pl-6 pr-2 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-1 focus:ring-blue-500"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
        <button
          onClick={() => setSort(s => s === 'newest' ? 'alpha' : 'newest')}
          title={sort === 'newest' ? 'Sort: newest first — click for A-Z' : 'Sort: A-Z — click for newest first'}
          className="px-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {sort === 'newest' ? <SortNewestIcon /> : <SortAlphaIcon />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 && (
          <p className="px-4 py-8 text-xs text-center text-gray-400 dark:text-gray-500">
            No conversations match "{search}"
          </p>
        )}

        {facebook.length > 0 && (
          <section>
            <PlatformHeader label="Facebook" count={facebook.length} color="text-blue-500 dark:text-blue-400" />
            {facebook.map(c => <ConversationItem key={c.id} conversation={c} />)}
          </section>
        )}

        {instagram.length > 0 && (
          <section>
            <PlatformHeader label="Instagram" count={instagram.length} color="text-pink-500 dark:text-pink-400" />
            {instagram.map(c => <ConversationItem key={c.id} conversation={c} />)}
          </section>
        )}
      </div>
    </div>
  )
}

function PlatformHeader({ label, count, color }) {
  return (
    <div className="px-3 pt-3 pb-1 sticky top-0 bg-white dark:bg-gray-950 z-10 flex items-center gap-1.5">
      <span className={`text-[10px] font-semibold uppercase tracking-wider ${color}`}>{label}</span>
      <span className="text-[10px] text-gray-400 dark:text-gray-600">{count}</span>
    </div>
  )
}
