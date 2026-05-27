import useStore from '../store/useStore'

function formatTime(ms) {
  if (!ms) return ''
  const date = new Date(ms)
  const now = new Date()
  const diffMs = now - date
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffDays === 0) return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  if (diffDays < 7) return date.toLocaleDateString(undefined, { weekday: 'short' })
  if (date.getFullYear() === now.getFullYear()) return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' })
}

function getPreview(msg) {
  if (!msg) return ''
  if (msg.isUnsent) return '[Message deleted]'
  if (msg.content) return msg.content
  if (msg.photos?.length) return '[Photo]'
  if (msg.videos?.length) return '[Video]'
  if (msg.audioFiles?.length) return '[Audio]'
  if (msg.sticker) return '[Sticker]'
  if (msg.gifs?.length) return '[GIF]'
  if (msg.files?.length) return '[File]'
  return ''
}

export default function ConversationItem({ conversation }) {
  const selectedId = useStore(s => s.selectedId)
  const selectConversation = useStore(s => s.selectConversation)

  const isSelected = selectedId === conversation.id
  const preview = getPreview(conversation.messages.at(-1))

  return (
    <button
      onClick={() => selectConversation(conversation.id)}
      className={[
        'w-full text-left px-3 py-2.5 flex gap-2.5 items-start transition-colors',
        isSelected
          ? 'bg-blue-50 dark:bg-blue-950/30'
          : 'hover:bg-gray-50 dark:hover:bg-gray-900/50',
      ].join(' ')}
    >
      <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-gray-400 select-none">
        {conversation.title.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-1">
          <span className={[
            'text-xs font-semibold truncate',
            isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-gray-100',
          ].join(' ')}>
            {conversation.title}
          </span>
          <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0 tabular-nums">
            {formatTime(conversation.lastTimestamp)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-1 mt-0.5">
          <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate leading-tight">
            {preview}
          </span>
          <span
            title={`${conversation.messages.length.toLocaleString()} messages`}
            className="text-[10px] text-gray-400 dark:text-gray-600 flex-shrink-0 tabular-nums"
          >
            {conversation.messages.length > 999
              ? `${(conversation.messages.length / 1000).toFixed(1)}k`
              : conversation.messages.length}
          </span>
        </div>
      </div>
    </button>
  )
}
