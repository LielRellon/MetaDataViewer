const MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif',
  webp: 'image/webp', heic: 'image/heic',
  mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', m4v: 'video/mp4',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav',
  aac: 'audio/aac', opus: 'audio/ogg',
}

export function mediaKind(uri) {
  const ext = uri?.split('.').pop()?.toLowerCase()
  const mime = MIME[ext]
  if (!mime) return { kind: 'file', mime: 'application/octet-stream' }
  if (mime.startsWith('image/')) return { kind: 'image', mime }
  if (mime.startsWith('video/')) return { kind: 'video', mime }
  if (mime.startsWith('audio/')) return { kind: 'audio', mime }
  return { kind: 'file', mime }
}

const MAX = 200
const cache = new Map() // uri -> { url, mime }

export async function getMediaUrl(uri, resolveMedia) {
  if (cache.has(uri)) {
    const entry = cache.get(uri)
    cache.delete(uri)
    cache.set(uri, entry) // refresh LRU position
    return entry.url
  }
  const buf = await resolveMedia(uri)
  if (!buf) return null
  const { mime } = mediaKind(uri)
  const url = URL.createObjectURL(new Blob([buf], { type: mime }))
  cache.set(uri, { url, mime })

  while (cache.size > MAX) {
    const oldestKey = cache.keys().next().value
    URL.revokeObjectURL(cache.get(oldestKey).url)
    cache.delete(oldestKey)
  }
  return url
}

export function clearMediaCache() {
  for (const { url } of cache.values()) URL.revokeObjectURL(url)
  cache.clear()
}
