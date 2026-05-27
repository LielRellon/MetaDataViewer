export function highlightParts(text, query) {
  if (!text || !query) return [{ text: text || '', match: false }]
  const lower = text.toLowerCase()
  const q = query.toLowerCase()
  const parts = []
  let i = 0
  while (i < text.length) {
    const idx = lower.indexOf(q, i)
    if (idx < 0) {
      parts.push({ text: text.slice(i), match: false })
      break
    }
    if (idx > i) parts.push({ text: text.slice(i, idx), match: false })
    parts.push({ text: text.slice(idx, idx + q.length), match: true })
    i = idx + q.length
  }
  return parts
}

export function countMatches(text, query) {
  if (!text || !query) return 0
  const lower = text.toLowerCase()
  const q = query.toLowerCase()
  let count = 0
  let i = 0
  while ((i = lower.indexOf(q, i)) !== -1) { count++; i += q.length }
  return count
}

export default function HighlightedText({
  text,
  query,
  className = '',
  matchClass = 'bg-yellow-300 dark:bg-yellow-500/50 text-inherit',
}) {
  if (!query || !text) return <span className={className}>{text || ''}</span>
  return (
    <span className={className}>
      {highlightParts(text, query).map((p, i) =>
        p.match
          ? <mark key={i} className={`${matchClass} rounded px-0.5`}>{p.text}</mark>
          : <span key={i}>{p.text}</span>
      )}
    </span>
  )
}
