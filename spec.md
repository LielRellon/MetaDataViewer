# Meta Data Viewer — Specification

## Overview

Web app that parses and displays data exported from Facebook and Instagram via Meta's "Download Your Information" feature. Runs entirely in-browser — no server, no data uploaded anywhere.

## Supported Export Formats

- Facebook export (JSON format) — ZIP or extracted folder
- Instagram export (JSON format) — ZIP or extracted folder
- Meta encodes text as latin1 misread as UTF-8 — app must fix this

## Features

### File Loading
- Drag-and-drop ZIP file directly
- Drag-and-drop extracted folder
- Auto-detect whether export is Facebook or Instagram
- Load multiple ZIPs (FB + IG simultaneously)

### Conversation List (Sidebar)
- Lists all conversations found in export
- Shows: contact name, last message preview, last message date
- Sortable: by date (newest first), by name
- Searchable by contact name
- Grouped by platform (Facebook / Instagram)

### Chat View
- Message bubbles (left = other, right = you)
- Sender name + timestamp on each message
- Handles deleted messages → show "[message deleted]" placeholder
- Handles missing content gracefully
- Supports message types: text, photos, videos, audio, files, stickers, GIFs
- Shows reactions (emoji) on messages
- Infinite scroll / virtualized list (handles 50k+ messages without freeze)
- Jump-to-date navigation

### Search
- Global search across all conversations
- Per-conversation search
- Highlights matched text
- Shows result count

### Media
- Inline image preview
- Video playback (if file available in export)
- Audio playback
- Click to expand full-size

### Export
- Export single conversation to HTML file (self-contained, shareable)
- Export single conversation to PDF
- Export to plain text (.txt)

### UI/UX
- Responsive layout (sidebar + main panel)
- Dark mode / light mode toggle
- Messenger-like visual style
- Encoding issue indicator (warns user if text looks garbled)

## Data Structures

### Facebook Messenger JSON
```
messages/inbox/{conversation_name}/
  message_1.json
  message_2.json   (if chat is long)
  photos/
  videos/
  audio/
```

Each `message_N.json`:
```json
{
  "participants": [{"name": "..."}],
  "messages": [
    {
      "sender_name": "...",
      "timestamp_ms": 1620000000000,
      "content": "...",
      "photos": [{"uri": "...", "creation_timestamp": 0}],
      "videos": [...],
      "audio_files": [...],
      "reactions": [{"reaction": "...", "actor": "..."}],
      "is_unsent": false
    }
  ]
}
```

### Instagram JSON
```
your_instagram_activity/messages/inbox/{conversation_name}/
  message_1.json
```

Similar structure to Facebook but under different path.

## Encoding Fix

Meta stores text encoded as latin1 bytes interpreted as UTF-8. Must decode:
```javascript
function fixEncoding(str) {
  if (!str) return str;
  try {
    return decodeURIComponent(escape(str));
  } catch {
    return str;
  }
}
```

## Non-Goals

- No server backend
- No database
- No user accounts / login
- No recovery of deleted message content (impossible — not in export)
- No support for old HTML-format exports (pre-2019)

## Privacy

- All processing happens client-side in browser
- No network requests after page load
- No analytics, no tracking
- Can be run fully offline (open HTML file locally)
