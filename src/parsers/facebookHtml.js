// Parser for modern Facebook "Download Your Information" HTML format.
// Each conversation is one or more `message_N.html` files containing a series of
// <section class="_a6-g"> elements, each one message.

const MONTHS = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
}

// Parse "Jun 08, 2024 1:51:44 pm" → ms epoch (local time).
function parseTimestamp(str) {
  if (!str) return 0
  const m = str.trim().match(
    /^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})\s*(am|pm|AM|PM)$/,
  )
  if (!m) return 0
  const [, monStr, dayStr, yearStr, hStr, minStr, secStr, ampm] = m
  const month = MONTHS[monStr.toLowerCase()]
  if (month == null) return 0
  let hour = parseInt(hStr, 10)
  const isPm = ampm.toLowerCase() === 'pm'
  if (hour === 12) hour = isPm ? 12 : 0
  else if (isPm) hour += 12
  return new Date(
    parseInt(yearStr, 10),
    month,
    parseInt(dayStr, 10),
    hour,
    parseInt(minStr, 10),
    parseInt(secStr, 10),
  ).getTime()
}

function extractMessageFromSection(section) {
  const senderEl = section.querySelector(':scope > h2')
  const senderName = senderEl?.textContent?.trim() || ''

  const tsEl = section.querySelector(':scope > footer ._a72d')
  const timestampMs = parseTimestamp(tsEl?.textContent || '')

  const bodyContainer = section.querySelector(':scope > div._a6-p')
  let content = null
  const photos = []
  const videos = []
  const audioFiles = []
  const gifs = []
  const files = []
  let sticker = null

  if (bodyContainer) {
    // Collect text from non-empty direct child divs (skip those that contain media).
    const textChunks = []
    const childDivs = bodyContainer.querySelectorAll(':scope > div')
    for (const outer of childDivs) {
      const inners = outer.querySelectorAll(':scope > div')
      for (const inner of inners) {
        if (inner.querySelector('a, img, video, audio')) continue
        const text = inner.textContent?.trim()
        if (text) textChunks.push(text)
      }
      if (!inners.length) {
        const text = outer.textContent?.trim()
        if (text) textChunks.push(text)
      }
    }
    if (textChunks.length) content = textChunks.join('\n').trim() || null

    // Media: any <a> / <img> / <video> / <audio> inside body container
    for (const a of bodyContainer.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href')
      if (!href || /^https?:\/\//.test(href)) continue
      const ext = href.split('.').pop()?.toLowerCase() || ''
      const item = { uri: href }
      if (['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(ext)) photos.push(item)
      else if (['gif'].includes(ext)) gifs.push(item)
      else if (['mp4', 'mov', 'webm', 'm4v'].includes(ext)) videos.push(item)
      else if (['mp3', 'm4a', 'ogg', 'wav', 'aac', 'opus'].includes(ext)) audioFiles.push(item)
      else files.push({ uri: href, name: href.split('/').pop() })
    }
    // Standalone <img> without <a> wrapper
    for (const img of bodyContainer.querySelectorAll('img')) {
      if (img.closest('a[href]')) continue
      const src = img.getAttribute('src')
      if (!src || src.startsWith('data:')) continue
      photos.push({ uri: src })
    }
    // <video> tags
    for (const v of bodyContainer.querySelectorAll('video')) {
      const src = v.querySelector('source')?.getAttribute('src') || v.getAttribute('src')
      if (src) videos.push({ uri: src })
    }
    // <audio> tags
    for (const a of bodyContainer.querySelectorAll('audio')) {
      const src = a.querySelector('source')?.getAttribute('src') || a.getAttribute('src')
      if (src) audioFiles.push({ uri: src })
    }
  }

  return {
    senderName,
    timestampMs,
    content,
    photos,
    videos,
    audioFiles,
    sticker,
    gifs,
    files,
    reactions: [],
    isUnsent: false,
  }
}

async function parseHtmlFile(text) {
  const doc = new DOMParser().parseFromString(text, 'text/html')
  const titleEl = doc.querySelector('header h1') || doc.querySelector('h1')
  const title = titleEl?.textContent?.trim() || null

  const sections = doc.querySelectorAll('main section._a6-g')
  const messages = []
  for (const section of sections) {
    const msg = extractMessageFromSection(section)
    // Filter out export-metadata sections (no real timestamp + no real sender)
    if (!msg.timestampMs && !msg.content && !msg.photos.length &&
        !msg.videos.length && !msg.audioFiles.length && !msg.files.length) {
      continue
    }
    messages.push(msg)
  }

  return { title, messages }
}

export async function parseFacebookHtml(fileMap) {
  const convGroups = new Map()
  for (const path of fileMap.keys()) {
    const match = path.match(/(?:^|.*\/)messages\/inbox\/([^/]+)\/(message_\d+\.html)$/)
    if (!match) continue
    const folder = match[1]
    if (!convGroups.has(folder)) convGroups.set(folder, [])
    convGroups.get(folder).push(path)
  }

  const results = []
  for (const [folder, paths] of convGroups) {
    let title = folder
    const participants = new Set()
    const allMessages = []

    for (const path of paths) {
      try {
        const buf = await fileMap.get(path)()
        const text = new TextDecoder('utf-8').decode(buf)
        const { title: parsedTitle, messages } = await parseHtmlFile(text)
        if (parsedTitle && title === folder) title = parsedTitle
        for (const m of messages) {
          if (m.senderName) participants.add(m.senderName)
          allMessages.push(m)
        }
      } catch (err) {
        console.warn(`Skipped HTML: ${path}`, err)
      }
    }

    allMessages.sort((a, b) => a.timestampMs - b.timestampMs)
    const normalized = allMessages.map((m, i) => ({ ...m, id: String(i) }))

    results.push({
      id: `facebook:${folder}`,
      platform: 'facebook',
      title,
      participants: [...participants],
      messages: normalized,
      lastTimestamp: normalized.at(-1)?.timestampMs ?? 0,
    })
  }

  const nonEmpty = results.filter(r => r.messages.length > 0)
  nonEmpty.sort((a, b) => b.lastTimestamp - a.lastTimestamp)
  return nonEmpty
}
