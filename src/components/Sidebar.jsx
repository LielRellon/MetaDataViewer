import { useRef, useState } from 'react'
import useStore from '../store/useStore'
import DropZone from './DropZone'
import ConversationList from './ConversationList'
import GlobalSearch from './GlobalSearch'
import { parseFileList } from '../parsers/index.js'

export default function Sidebar() {
  const conversations = useStore(s => s.conversations)
  const loading = useStore(s => s.loading)
  const loadingMessage = useStore(s => s.loadingMessage)
  const error = useStore(s => s.error)
  const clearError = useStore(s => s.clearError)
  const addConversations = useStore(s => s.addConversations)
  const setLoading = useStore(s => s.setLoading)
  const setError = useStore(s => s.setError)

  const addInputRef = useRef(null)
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false)

  async function handleAddFiles(files) {
    setLoading(true, 'Parsing export...')
    try {
      const convos = await parseFileList(Array.from(files))
      addConversations(convos)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <aside className="w-80 flex-shrink-0 border-r border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <h1 className="text-sm font-semibold text-gray-900 dark:text-white">Meta Data Viewer</h1>
        {conversations.length > 0 && (
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setGlobalSearchOpen(v => !v)}
              title="Search all messages"
              className={[
                'p-1 rounded-md transition-colors',
                globalSearchOpen
                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800',
              ].join(' ')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
            <button
              onClick={() => addInputRef.current?.click()}
              title="Load another export"
              className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <input
        ref={addInputRef}
        type="file"
        accept=".zip"
        multiple
        className="hidden"
        onChange={e => handleAddFiles(e.target.files)}
      />

      {error && (
        <div className="mx-3 mt-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 flex-shrink-0">
          <p className="text-xs text-red-700 dark:text-red-400">{error}</p>
          <button
            onClick={clearError}
            className="mt-1 text-xs text-red-500 dark:text-red-400 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center flex-1 gap-3 p-8">
          <div className="animate-spin rounded-full h-7 w-7 border-2 border-blue-600 border-t-transparent" />
          <p className="text-xs text-gray-500">{loadingMessage || 'Loading...'}</p>
        </div>
      ) : conversations.length === 0 ? (
        <DropZone />
      ) : globalSearchOpen ? (
        <GlobalSearch onClose={() => setGlobalSearchOpen(false)} />
      ) : (
        <ConversationList />
      )}
    </aside>
  )
}
