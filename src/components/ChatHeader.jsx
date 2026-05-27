import { useState, useRef, useEffect } from 'react'
import ExportMenu from './ExportMenu'

const PLATFORM_LABEL = {
  facebook: { name: 'Facebook', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' },
  instagram: { name: 'Instagram', color: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-400' },
}

export default function ChatHeader({ conversation, onJumpToDate, selfName, onToggleSearch, searchActive }) {
  const [showDatePicker, setShowDatePicker] = useState(false)
  const dateInputRef = useRef(null)
  const platform = PLATFORM_LABEL[conversation.platform] || { name: conversation.platform, color: '' }

  const others = conversation.participants.filter(p => p !== selfName)
  const subtitle = conversation.participants.length > 2
    ? `${conversation.participants.length} participants`
    : others.join(', ') || conversation.participants.join(', ')

  const minDate = conversation.messages[0]?.timestampMs
  const maxDate = conversation.messages.at(-1)?.timestampMs

  useEffect(() => {
    if (showDatePicker) dateInputRef.current?.showPicker?.()
  }, [showDatePicker])

  function handleDateChange(e) {
    const val = e.target.value
    if (!val) return
    const ms = new Date(val + 'T00:00:00').getTime()
    onJumpToDate(ms)
    setShowDatePicker(false)
  }

  return (
    <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
      <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-gray-400 select-none">
        {conversation.title.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
            {conversation.title}
          </h2>
          <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded ${platform.color}`}>
            {platform.name}
          </span>
        </div>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
          {subtitle} · {conversation.messages.length.toLocaleString()} messages
        </p>
      </div>

      <div className="flex items-center gap-1 relative">
        <button
          onClick={onToggleSearch}
          title="Search in conversation"
          className={[
            'p-1.5 rounded-md transition-colors',
            searchActive
              ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800',
          ].join(' ')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>

        <button
          onClick={() => setShowDatePicker(v => !v)}
          title="Jump to date"
          className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </button>
        {showDatePicker && (
          <input
            ref={dateInputRef}
            type="date"
            min={minDate ? new Date(minDate).toISOString().slice(0, 10) : undefined}
            max={maxDate ? new Date(maxDate).toISOString().slice(0, 10) : undefined}
            onChange={handleDateChange}
            onBlur={() => setShowDatePicker(false)}
            className="absolute right-0 top-full mt-1 text-xs px-2 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
          />
        )}

        <ExportMenu conversation={conversation} />
      </div>
    </header>
  )
}
