import { fixEncoding } from './encoding.js'

function normalizeMessage(msg, idx) {
  return {
    id: String(idx),
    senderName: fixEncoding(msg.sender_name) || '',
    timestampMs: msg.timestamp_ms || 0,
    content: msg.is_unsent ? null : (msg.content != null ? fixEncoding(msg.content) : null),
    photos: (msg.photos || []).map(p => ({ uri: p.uri })),
    videos: (msg.videos || []).map(v => ({ uri: v.uri })),
    audioFiles: (msg.audio_files || []).map(a => ({ uri: a.uri })),
    sticker: msg.sticker ? { uri: msg.sticker.uri } : null,
    gifs: (msg.gifs || []).map(g => ({ uri: g.uri })),
    files: [],
    reactions: (msg.reactions || []).map(r => ({
      reaction: fixEncoding(r.reaction),
      actor: fixEncoding(r.actor),
    })),
    isUnsent: !!msg.is_unsent,
    likedContent: msg.liked_content
      ? { content: fixEncoding(msg.liked_content.text), author: fixEncoding(msg.liked_content.sender) }
      : null,
  }
}

export async function parseInstagram(fileMap) {
  const convGroups = new Map()

  for (const path of fileMap.keys()) {
    const match = path.match(/(?:^|.*\/)your_instagram_activity\/messages\/inbox\/([^/]+)\/(message_\d+\.json)$/)
    if (!match) continue
    const folder = match[1]
    if (!convGroups.has(folder)) convGroups.set(folder, [])
    convGroups.get(folder).push(path)
  }

  const results = []

  for (const [folder, paths] of convGroups) {
    let title = folder
    let participants = []
    const allMessages = []

    for (const path of paths) {
      try {
        const buf = await fileMap.get(path)()
        const data = JSON.parse(new TextDecoder().decode(buf))
        if (data.title) title = fixEncoding(data.title)
        if (!participants.length && data.participants) {
          participants = data.participants.map(p => fixEncoding(p.name))
        }
        allMessages.push(...(data.messages || []))
      } catch (err) {
        console.warn(`Skipped unreadable JSON: ${path}`, err)
      }
    }

    allMessages.sort((a, b) => a.timestamp_ms - b.timestamp_ms)
    const messages = allMessages.map(normalizeMessage)

    results.push({
      id: `instagram:${folder}`,
      platform: 'instagram',
      title,
      participants,
      messages,
      lastTimestamp: messages.at(-1)?.timestampMs ?? 0,
    })
  }

  const nonEmpty = results.filter(r => r.messages.length > 0)
  nonEmpty.sort((a, b) => b.lastTimestamp - a.lastTimestamp)
  return nonEmpty
}
