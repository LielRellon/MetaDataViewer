import { memo, useState } from 'react'
import MediaItem from './MediaItem'
import Lightbox from './Lightbox'
import HighlightedText from './HighlightedText'

function formatTimestamp(ms) {
  if (!ms) return ''
  const d = new Date(ms)
  return d.toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  })
}

function MediaContent({ msg, resolveMedia, onLightbox }) {
  const photos = msg.photos || []
  const videos = msg.videos || []
  const audio = msg.audioFiles || []
  const files = msg.files || []
  const gifs = msg.gifs || []
  const sticker = msg.sticker

  if (!photos.length && !videos.length && !audio.length && !files.length && !gifs.length && !sticker) {
    return null
  }

  return (
    <div className="flex flex-col gap-1.5 mt-1">
      {photos.length > 0 && (
        <div className={`grid gap-1 ${photos.length === 1 ? 'grid-cols-1' : photos.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {photos.map((p, i) => (
            <MediaItem
              key={i}
              uri={p.uri}
              resolveMedia={resolveMedia}
              sizeClass={photos.length === 1 ? 'max-w-[280px] max-h-[280px]' : 'w-full aspect-square'}
              onLightbox={onLightbox}
            />
          ))}
        </div>
      )}
      {videos.map((v, i) => (
        <MediaItem key={`v${i}`} uri={v.uri} resolveMedia={resolveMedia} sizeClass="max-w-[320px]" onLightbox={onLightbox} />
      ))}
      {gifs.map((g, i) => (
        <MediaItem key={`g${i}`} uri={g.uri} resolveMedia={resolveMedia} sizeClass="max-w-[240px]" onLightbox={onLightbox} />
      ))}
      {sticker && (
        <MediaItem uri={sticker.uri} resolveMedia={resolveMedia} sizeClass="max-w-[120px] max-h-[120px]" onLightbox={onLightbox} />
      )}
      {audio.map((a, i) => (
        <MediaItem key={`a${i}`} uri={a.uri} resolveMedia={resolveMedia} />
      ))}
      {files.map((f, i) => (
        <MediaItem key={`f${i}`} uri={f.uri} resolveMedia={resolveMedia} />
      ))}
    </div>
  )
}

function Reactions({ reactions }) {
  if (!reactions?.length) return null
  const counts = new Map()
  for (const r of reactions) {
    counts.set(r.reaction, (counts.get(r.reaction) || 0) + 1)
  }
  return (
    <div className="flex gap-0.5 mt-0.5 ml-2">
      {[...counts.entries()].map(([emoji, count]) => (
        <span
          key={emoji}
          title={reactions.filter(r => r.reaction === emoji).map(r => r.actor).join(', ')}
          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[10px] shadow-sm"
        >
          <span>{emoji}</span>
          {count > 1 && <span className="text-gray-500">{count}</span>}
        </span>
      ))}
    </div>
  )
}

function Message({ message, selfName, showSenderName, isGrouped, resolveMedia, highlight, isActiveMatch }) {
  const [lightbox, setLightbox] = useState(null)
  const isSelf = message.senderName === selfName
  const align = isSelf ? 'items-end' : 'items-start'
  const bubble = isSelf
    ? 'bg-blue-600 text-white'
    : 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
  const activeRing = isActiveMatch ? 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-white dark:ring-offset-gray-950' : ''

  if (message.isUnsent) {
    return (
      <div className={`flex flex-col px-4 ${isGrouped ? 'mt-0.5' : 'mt-3'} ${align}`}>
        <div className="max-w-[70%] px-3 py-1.5 rounded-2xl bg-gray-100 dark:bg-gray-900 text-gray-400 dark:text-gray-500 text-xs italic">
          [Message deleted]
        </div>
      </div>
    )
  }

  return (
    <>
      <div className={`group flex flex-col px-4 ${isGrouped ? 'mt-0.5' : 'mt-3'} ${align}`}>
        {showSenderName && !isSelf && (
          <span className="text-[10px] text-gray-500 dark:text-gray-400 mb-0.5 ml-3">
            {message.senderName}
          </span>
        )}
        <div className="flex flex-col gap-1 max-w-[70%]">
          {(message.content || hasAnyMedia(message)) && (
            <div className={`px-3 py-1.5 rounded-2xl ${bubble} ${activeRing} break-words`}>
              {message.content && (
                <p className="text-sm whitespace-pre-wrap leading-snug">
                  <HighlightedText text={message.content} query={highlight} />
                </p>
              )}
              <MediaContent msg={message} resolveMedia={resolveMedia} onLightbox={setLightbox} />
            </div>
          )}
        </div>
        <Reactions reactions={message.reactions} />
        <span
          className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 mx-3 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {formatTimestamp(message.timestampMs)}
        </span>
      </div>

      {lightbox && (
        <Lightbox src={lightbox.src} kind={lightbox.kind} onClose={() => setLightbox(null)} />
      )}
    </>
  )
}

function hasAnyMedia(msg) {
  return !!(msg.photos?.length || msg.videos?.length || msg.audioFiles?.length ||
    msg.files?.length || msg.gifs?.length || msg.sticker)
}

export default memo(Message)
