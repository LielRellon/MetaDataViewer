import { useRef, useState, useEffect, useMemo } from 'react'
import useStore from '../store/useStore'
import ChatHeader from './ChatHeader'
import MessageList from './MessageList'
import SearchBar from './SearchBar'
import EncodingWarning from './EncodingWarning'

export default function ChatView() {
  const conversation = useStore(s => s.conversations.find(c => c.id === s.selectedId))
  const selfName = useStore(s => s.selfName)
  const searchQuery = useStore(s => s.searchQuery)
  const setSearchQuery = useStore(s => s.setSearchQuery)
  const pendingJumpTs = useStore(s => s.pendingJumpTs)
  const clearPendingJump = useStore(s => s.clearPendingJump)

  const listRef = useRef(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeMatchIdx, setActiveMatchIdx] = useState(0)

  const matchedIndices = useMemo(() => {
    if (!searchQuery || !conversation) return []
    const q = searchQuery.toLowerCase()
    const out = []
    const msgs = conversation.messages
    for (let i = 0; i < msgs.length; i++) {
      const c = msgs[i].content
      if (c && c.toLowerCase().includes(q)) out.push(i)
    }
    return out
  }, [conversation, searchQuery])

  // Reset active match when query changes
  useEffect(() => {
    setActiveMatchIdx(0)
  }, [searchQuery, conversation?.id])

  // Open search bar automatically when searchQuery is set externally (global search)
  useEffect(() => {
    if (searchQuery) setSearchOpen(true)
  }, [searchQuery])

  // Scroll to active match
  useEffect(() => {
    if (matchedIndices.length === 0) return
    const msgIdx = matchedIndices[activeMatchIdx]
    if (msgIdx == null) return
    listRef.current?.scrollToMessageIndex(msgIdx)
  }, [activeMatchIdx, matchedIndices])

  // Ctrl+F / Cmd+F to open search
  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Handle pendingJumpTs from global search click
  useEffect(() => {
    if (!pendingJumpTs || !conversation) return
    const idx = conversation.messages.findIndex(m => m.timestampMs === pendingJumpTs)
    if (idx >= 0) {
      // If there are matches, set the active match index so style + scroll sync
      const matchIdx = matchedIndices.indexOf(idx)
      if (matchIdx >= 0) {
        setActiveMatchIdx(matchIdx)
      } else {
        listRef.current?.scrollToMessageIndex(idx)
      }
    }
    clearPendingJump()
  }, [pendingJumpTs, conversation, matchedIndices, clearPendingJump])

  if (!conversation) return null

  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
  }

  function nextMatch() {
    if (matchedIndices.length === 0) return
    setActiveMatchIdx(i => (i + 1) % matchedIndices.length)
  }

  function prevMatch() {
    if (matchedIndices.length === 0) return
    setActiveMatchIdx(i => (i - 1 + matchedIndices.length) % matchedIndices.length)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <ChatHeader
        conversation={conversation}
        selfName={selfName}
        onJumpToDate={(ms) => listRef.current?.scrollToTimestamp(ms)}
        onToggleSearch={() => {
          if (searchOpen) closeSearch()
          else setSearchOpen(true)
        }}
        searchActive={searchOpen}
      />

      <EncodingWarning conversation={conversation} />

      {searchOpen && (
        <SearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          matchCount={matchedIndices.length}
          activeMatchIdx={activeMatchIdx}
          onNext={nextMatch}
          onPrev={prevMatch}
          onClose={closeSearch}
        />
      )}

      <MessageList
        ref={listRef}
        key={conversation.id}
        messages={conversation.messages}
        participants={conversation.participants}
        selfName={selfName}
        resolveMedia={conversation.resolveMedia}
        highlight={searchOpen ? searchQuery : ''}
        activeMessageIdx={matchedIndices[activeMatchIdx]}
      />
    </div>
  )
}
