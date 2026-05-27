import { useEffect, useState } from 'react'
import useStore from './store/useStore'
import Sidebar from './components/Sidebar'
import EmptyState from './components/EmptyState'
import ThemeToggle from './components/ThemeToggle'
import ChatView from './components/ChatView'

export default function App() {
  const theme = useStore(s => s.theme)
  const selectedId = useStore(s => s.selectedId)
  const conversations = useStore(s => s.conversations)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Close sidebar on mobile when conversation selected
  useEffect(() => {
    if (selectedId) setSidebarOpen(false)
  }, [selectedId])

  const hasConvos = conversations.length > 0

  return (
    <div className="flex h-full overflow-hidden bg-white dark:bg-gray-950 relative">
      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="md:hidden fixed inset-0 bg-black/40 z-20"
        />
      )}

      <div
        className={[
          'flex-shrink-0 z-30 transform transition-transform duration-200 ease-out',
          'fixed inset-y-0 left-0 md:relative md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        ].join(' ')}
      >
        <Sidebar />
      </div>

      <main className="relative flex-1 overflow-hidden flex flex-col">
        {/* Mobile menu button - shows when sidebar is closed and there's content to navigate */}
        {hasConvos && (
          <button
            onClick={() => setSidebarOpen(true)}
            title="Open sidebar"
            className="md:hidden absolute top-3 left-3 z-10 p-2 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        )}

        <div className="absolute top-3 right-3 z-10">
          <ThemeToggle />
        </div>

        {selectedId ? <ChatView /> : <EmptyState />}
      </main>
    </div>
  )
}
