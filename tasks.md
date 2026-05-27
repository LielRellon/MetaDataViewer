# Meta Data Viewer — Tasks

## Phase 1 — Foundation
- [x] Scaffold Vite + React project
- [x] Install dependencies (Tailwind, JSZip, Zustand, TanStack Virtual)
- [x] Configure Tailwind CSS
- [x] Create base layout (sidebar + main panel split)
- [x] Create DropZone component (drag-and-drop + click-to-upload)
- [x] Wire Zustand store (initial shape)
- [x] Dark/light mode toggle (Tailwind dark class strategy)

## Phase 2 — Parsers
- [x] `encoding.js` — latin1 fix utility
- [x] `facebook.js` — parse `messages/inbox/` folder structure
  - [x] Handle multiple `message_N.json` files per conversation (merge + sort)
  - [x] Extract participants, messages, media URIs, reactions
  - [x] Apply encoding fix to all string fields
- [x] `instagram.js` — parse `your_instagram_activity/messages/inbox/`
  - [x] Same merge logic for split files
- [x] `index.js` — detect FB vs IG from folder structure
- [x] ZIP support — use JSZip to read ZIP without extraction
- [ ] Unit test parsers with sample JSON fixtures

## Phase 3 — Conversation List
- [x] `ConversationList.jsx` — renders all parsed conversations
- [x] `ConversationItem.jsx` — name, last message preview, timestamp, platform badge
- [x] Sort by: newest message (default), alphabetical
- [x] Filter/search by contact name
- [x] Group by platform (Facebook / Instagram sections)
- [x] Selected state highlight
- [x] Message count badge

## Phase 4 — Chat View
- [x] `ChatView.jsx` — container, header, message list
- [x] `ChatHeader.jsx` — conversation name, participant count, export button
- [x] `MessageList.jsx` — TanStack Virtual virtualized list
  - [x] Reverse chronological load (newest at bottom)
  - [x] Scroll to bottom on conversation select
- [x] `Message.jsx` — bubble component
  - [x] Left/right alignment (other/self)
  - [x] Sender name (group chats)
  - [x] Timestamp (hover or always-visible toggle)
  - [x] Deleted message placeholder `[message deleted]`
  - [x] Reactions display
- [x] Jump-to-date picker

## Phase 5 — Media
- [x] `MediaMessage.jsx` — handles photo/video/audio/sticker/GIF (as `MediaItem.jsx`)
- [x] Extract media blob URLs from ZIP on demand
- [x] Inline image preview (thumbnail in bubble)
- [x] Lightbox / full-size image expand (click)
- [x] Video player (HTML5 `<video>`)
- [x] Audio player (HTML5 `<audio>`)
- [x] Revoke blob URLs on unmount (memory cleanup) — LRU cache, max 200, revoke on eviction
- [x] Fallback UI when media file missing from export

## Phase 6 — Search
- [x] `SearchBar.jsx` — input with clear button
- [x] Per-conversation search (highlight + next/prev navigation, Enter/Shift+Enter, Esc to close)
- [x] Highlight matched text in message bubbles
- [x] Result count display (`N / total`)
- [x] Global search (across all conversations) — shows results list with snippets
- [x] Click result → navigate to that conversation + scroll to message

## Phase 7 — Export
- [x] `ExportMenu.jsx` — dropdown with export options
- [x] Export to HTML — self-contained file with inline CSS + messages
- [x] Export to PDF — via popup window + `window.print()` (no extra deps)
- [x] Export to plain text — `[timestamp] sender: content` per line

## Phase 8 — Polish
- [x] Loading spinner during ZIP parse
- [x] Error boundary — graceful error messages
- [x] Encoding warning banner (if garbled text detected)
- [x] Empty state UI (before any file loaded)
- [x] Responsive layout (mobile-friendly sidebar toggle)
- [x] Keyboard shortcuts (search: Ctrl+F, next result: Enter)
- [x] README with usage instructions

## Bugs / Known Issues (track here as found)
- (none yet)
