# Meta Data Viewer — Implementation Plan

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| Vite | Build tool / dev server |
| Tailwind CSS | Styling |
| JSZip | Parse ZIP files in-browser |
| react-virtual (TanStack Virtual) | Virtualized message list |
| react-pdf / html2canvas | PDF export |
| Zustand | Global state (loaded chats, selected chat, search) |

## Architecture

```
meta-data-viewer/
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── store/
│   │   └── useStore.js          # Zustand global state
│   ├── parsers/
│   │   ├── index.js             # Entry point, detects FB vs IG
│   │   ├── facebook.js          # Facebook JSON parser
│   │   ├── instagram.js         # Instagram JSON parser
│   │   └── encoding.js          # Latin1 encoding fix
│   ├── components/
│   │   ├── DropZone.jsx         # File/ZIP drag-and-drop
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ConversationList.jsx
│   │   │   └── ConversationItem.jsx
│   │   ├── ChatView/
│   │   │   ├── ChatView.jsx
│   │   │   ├── MessageList.jsx  # Virtualized
│   │   │   ├── Message.jsx
│   │   │   ├── MediaMessage.jsx
│   │   │   └── ChatHeader.jsx
│   │   ├── Search/
│   │   │   ├── GlobalSearch.jsx
│   │   │   └── SearchBar.jsx
│   │   └── Export/
│   │       └── ExportMenu.jsx
│   └── utils/
│       ├── dateFormat.js
│       └── export.js
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

## Data Flow

```
User drops ZIP/folder
  → DropZone reads file
  → Parser detects platform (FB or IG)
  → Parser extracts all conversations + messages
  → Encoding fix applied to all text fields
  → Zustand store updated with parsed data
  → Sidebar renders conversation list
  → User clicks conversation
  → ChatView renders virtualized message list
```

## Parsed Data Shape (internal)

```javascript
// Store shape
{
  conversations: [
    {
      id: "unique_id",
      platform: "facebook" | "instagram",
      title: "Contact Name",
      participants: ["name1", "name2"],
      messages: [
        {
          id: "msg_id",
          sender: "name",
          timestamp: 1620000000000,
          content: "text or null",
          isDeleted: false,
          media: { type: "photo|video|audio|sticker", uri: "path" } | null,
          reactions: [{ emoji: "👍", actor: "name" }]
        }
      ],
      lastMessage: { content, timestamp },
      messageCount: 0
    }
  ],
  selectedConversationId: null,
  searchQuery: "",
  theme: "light" | "dark"
}
```

## Phases

### Phase 1 — Foundation
Scaffold project, routing, layout shell, drag-and-drop zone.

### Phase 2 — Parsers
Facebook parser, Instagram parser, encoding fix, ZIP support, multi-file merge (message_1.json + message_2.json).

### Phase 3 — Conversation List
Sidebar with list, sorting, grouping by platform.

### Phase 4 — Chat View
Virtualized message list, bubbles, timestamps, deleted message placeholders.

### Phase 5 — Media
Inline images, video/audio players, full-size expand.

### Phase 6 — Search
Global search, per-chat search, highlight matches.

### Phase 7 — Export
HTML export, PDF export, plain text export.

### Phase 8 — Polish
Dark mode, responsive layout, loading states, error handling, encoding warning.

## Key Technical Decisions

**Virtualization required:** react-virtual. Without it, 50k+ message chats freeze browser on render.

**No backend:** JSZip handles ZIP in browser via FileReader API. No server needed.

**Encoding:** Apply fix at parse time, not render time. Store clean strings.

**Multi-file chats:** Sort `message_N.json` files numerically, merge `.messages` arrays, sort merged array by `timestamp_ms`.

**Media files:** URI in JSON points to relative path inside ZIP. Extract blob URL on demand, revoke when component unmounts.
