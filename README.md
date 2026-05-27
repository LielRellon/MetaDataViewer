# Meta Data Viewer

Browser app to view Facebook and Instagram message exports from Meta's "Download Your Information" feature. Runs entirely client-side — nothing uploaded.

## Features

- Drop a ZIP or extracted folder (Facebook or Instagram, multiple at once)
- Auto-detect platform, merge split `message_N.json` files
- Conversation list: search by contact name, sort by newest / A-Z, grouped by platform
- Chat view: virtualized list handles 50k+ messages, message bubbles, reactions, deleted-message placeholders, group-chat sender labels, day dividers
- Media: inline photo grids, video / audio / sticker / GIF / file rendering, click image or double-click video for lightbox
- Per-conversation search with highlight + prev/next navigation
- Global search across all conversations with snippet results
- Jump-to-date picker
- Export single conversation to HTML, PDF (via print dialog), or plain text
- Dark / light mode toggle
- Encoding fix for Meta's latin1-as-UTF-8 mojibake, with warning when residual garble detected
- Mobile-responsive layout (sidebar overlay)

## Privacy

- All parsing runs in the browser. No network requests after page load.
- No analytics, no tracking.
- Works fully offline once loaded.

## Usage

```bash
npm install
npm run dev      # start dev server
npm run build    # production build
npm run preview  # preview production build
```

Open the URL printed by `npm run dev`, then drop a Meta export ZIP (or an extracted folder) on the drop zone.

## Keyboard shortcuts

- `Ctrl+F` / `Cmd+F` — open search in current conversation
- `Enter` — jump to next match
- `Shift+Enter` — jump to previous match
- `Esc` — close search bar / lightbox / date picker

## Supported export formats

- Facebook export, JSON format — folder structure `messages/inbox/{conversation}/message_N.json`
- Instagram export, JSON format — folder structure `your_instagram_activity/messages/inbox/{conversation}/message_N.json`
- Old HTML-format exports (pre-2019) — not supported

## Stack

- React 19 + Vite 8
- Tailwind CSS 4
- Zustand (state)
- JSZip (ZIP reading)
- TanStack Virtual (virtualization)

## Architecture

- `src/parsers/` — `encoding.js` (latin1 fix), `facebook.js` / `instagram.js` (per-platform parse), `index.js` (auto-detect, ZIP / FileList input, attach `resolveMedia` to each conversation)
- `src/store/useStore.js` — Zustand store: conversations, selection, search state, theme, errors, `selfName` inference
- `src/components/` — UI components
- `src/utils/export.js` — HTML / PDF / text export
