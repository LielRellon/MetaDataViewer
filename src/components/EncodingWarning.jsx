import { useState, useMemo } from 'react'

const MOJIBAKE_RE = /[ÃÂ][-¿]|â€[™œšžŸ]|Ã[¡-¿]/

export function hasMojibake(conversation) {
  // Sample up to 100 messages for mojibake patterns (post-encoding-fix)
  const msgs = conversation.messages
  const sampleSize = Math.min(msgs.length, 100)
  let suspicious = 0
  for (let i = 0; i < sampleSize; i++) {
    const c = msgs[i].content
    if (c && MOJIBAKE_RE.test(c)) suspicious++
  }
  return suspicious >= Math.max(3, sampleSize * 0.05)
}

export default function EncodingWarning({ conversation }) {
  const [dismissed, setDismissed] = useState(false)
  const suspect = useMemo(() => hasMojibake(conversation), [conversation])

  if (!suspect || dismissed) return null

  return (
    <div className="flex items-start gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800/50 flex-shrink-0">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0"
      >
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <div className="flex-1 text-[11px] text-amber-800 dark:text-amber-300">
        Text may be garbled. Meta's encoding fix did not fully resolve characters in this conversation.
      </div>
      <button
        onClick={() => setDismissed(true)}
        title="Dismiss"
        className="text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 flex-shrink-0"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  )
}
