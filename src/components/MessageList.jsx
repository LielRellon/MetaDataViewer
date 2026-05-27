import { useRef, useEffect, useImperativeHandle, forwardRef, useMemo } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import Message from './Message'

function sameDay(a, b) {
  if (!a || !b) return false
  const da = new Date(a), db = new Date(b)
  return da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
}

function formatDateDivider(ms) {
  const d = new Date(ms)
  const now = new Date()
  if (d.getFullYear() === now.getFullYear()) {
    return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
  }
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

const MessageList = forwardRef(function MessageList(
  { messages, participants, selfName, resolveMedia, highlight, activeMessageIdx },
  ref,
) {
  const parentRef = useRef(null)
  const showSenderName = (participants?.length ?? 0) > 2

  const { items, msgIdxToItemIdx } = useMemo(() => {
    const out = []
    const map = []
    let prevTs = null
    let prevSender = null
    for (let i = 0; i < messages.length; i++) {
      const m = messages[i]
      if (!sameDay(prevTs, m.timestampMs)) {
        out.push({ type: 'divider', ts: m.timestampMs, key: `d:${m.timestampMs}:${i}` })
        prevSender = null
      }
      const isGrouped = prevSender === m.senderName && sameDay(prevTs, m.timestampMs)
      map[i] = out.length
      out.push({ type: 'message', message: m, msgIdx: i, isGrouped, key: `m:${i}` })
      prevTs = m.timestampMs
      prevSender = m.senderName
    }
    return { items: out, msgIdxToItemIdx: map }
  }, [messages])

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60,
    overscan: 12,
    getItemKey: (i) => items[i].key,
  })

  useEffect(() => {
    if (items.length > 0) {
      virtualizer.scrollToIndex(items.length - 1, { align: 'end' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length])

  useImperativeHandle(ref, () => ({
    scrollToTimestamp(ms) {
      const idx = items.findIndex(it => it.type === 'message' && it.message.timestampMs >= ms)
      if (idx >= 0) virtualizer.scrollToIndex(idx, { align: 'start' })
    },
    scrollToMessageIndex(msgIdx) {
      const itemIdx = msgIdxToItemIdx[msgIdx]
      if (itemIdx != null) virtualizer.scrollToIndex(itemIdx, { align: 'center' })
    },
    scrollToBottom() {
      if (items.length) virtualizer.scrollToIndex(items.length - 1, { align: 'end' })
    },
  }), [items, msgIdxToItemIdx, virtualizer])

  return (
    <div
      ref={parentRef}
      className="flex-1 overflow-y-auto"
      style={{ contain: 'strict' }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map(vItem => {
          const item = items[vItem.index]
          return (
            <div
              key={vItem.key}
              data-index={vItem.index}
              ref={virtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${vItem.start}px)`,
              }}
            >
              {item.type === 'divider' ? (
                <div className="flex items-center justify-center my-4 px-4">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 px-3 py-1 bg-gray-100 dark:bg-gray-900 rounded-full">
                    {formatDateDivider(item.ts)}
                  </span>
                </div>
              ) : (
                <Message
                  message={item.message}
                  selfName={selfName}
                  showSenderName={showSenderName && !item.isGrouped}
                  isGrouped={item.isGrouped}
                  resolveMedia={resolveMedia}
                  highlight={highlight}
                  isActiveMatch={activeMessageIdx === item.msgIdx}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
})

export default MessageList
