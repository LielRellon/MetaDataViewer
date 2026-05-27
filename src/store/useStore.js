import { create } from 'zustand'

function inferSelfName(conversations) {
  const senderConvoCount = new Map()
  for (const c of conversations) {
    const senders = new Set(c.messages.map(m => m.senderName).filter(Boolean))
    for (const s of senders) {
      senderConvoCount.set(s, (senderConvoCount.get(s) || 0) + 1)
    }
  }
  let max = 0, self = null
  for (const [s, count] of senderConvoCount) {
    if (count > max) { max = count; self = s }
  }
  return self
}

const useStore = create((set, get) => ({
  conversations: [],
  selectedId: null,
  searchQuery: '',
  globalSearch: '',
  selfName: null,
  pendingJumpTs: null,
  theme: localStorage.getItem('theme') || 'light',
  loading: false,
  loadingMessage: '',
  error: null,

  setConversations: (conversations) => set({
    conversations,
    selfName: inferSelfName(conversations),
  }),

  addConversations: (newConvos) =>
    set((state) => {
      const all = [...state.conversations, ...newConvos]
      return { conversations: all, selfName: inferSelfName(all) }
    }),

  selectConversation: (id) => set({ selectedId: id, searchQuery: '' }),

  setSearchQuery: (q) => set({ searchQuery: q }),

  setGlobalSearch: (q) => set({ globalSearch: q }),

  openSearchResult: (convId, query, jumpTs) => set({
    selectedId: convId,
    searchQuery: query,
    pendingJumpTs: jumpTs,
  }),

  clearPendingJump: () => set({ pendingJumpTs: null }),

  setSelfName: (name) => set({ selfName: name }),

  setTheme: (theme) => {
    localStorage.setItem('theme', theme)
    set({ theme })
  },

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', next)
    set({ theme: next })
  },

  setLoading: (loading, message = '') => set({ loading, loadingMessage: message }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),

  getSelectedConversation: () => {
    const { conversations, selectedId } = get()
    return conversations.find((c) => c.id === selectedId) || null
  },
}))

export default useStore
