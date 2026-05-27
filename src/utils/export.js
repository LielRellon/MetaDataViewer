function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function safeFilename(name) {
  return (name || 'conversation').replace(/[^a-z0-9_\-. ]/gi, '_').slice(0, 80) || 'conversation'
}

function formatTs(ms) {
  if (!ms) return ''
  return new Date(ms).toLocaleString(undefined, {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

function mediaLabel(msg) {
  const parts = []
  if (msg.photos?.length) parts.push(`[${msg.photos.length} photo${msg.photos.length > 1 ? 's' : ''}]`)
  if (msg.videos?.length) parts.push(`[${msg.videos.length} video${msg.videos.length > 1 ? 's' : ''}]`)
  if (msg.audioFiles?.length) parts.push('[audio]')
  if (msg.sticker) parts.push('[sticker]')
  if (msg.gifs?.length) parts.push('[gif]')
  if (msg.files?.length) parts.push(`[${msg.files.length} file${msg.files.length > 1 ? 's' : ''}]`)
  return parts.join(' ')
}

function escapeHtml(s) {
  return (s ?? '').toString().replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]))
}

export function exportText(conv, selfName) {
  const lines = []
  lines.push(`Conversation: ${conv.title}`)
  lines.push(`Platform: ${conv.platform}`)
  lines.push(`Participants: ${conv.participants.join(', ')}`)
  lines.push(`Messages: ${conv.messages.length}`)
  lines.push(`Exported: ${new Date().toISOString()}`)
  lines.push('='.repeat(60))
  lines.push('')

  for (const m of conv.messages) {
    const sender = m.senderName === selfName ? `${m.senderName} (you)` : m.senderName
    const ts = formatTs(m.timestampMs)
    if (m.isUnsent) {
      lines.push(`[${ts}] ${sender}: [message deleted]`)
      continue
    }
    const media = mediaLabel(m)
    const content = (m.content || '') + (media ? (m.content ? ` ${media}` : media) : '')
    lines.push(`[${ts}] ${sender}: ${content}`)
    if (m.reactions?.length) {
      const reactions = m.reactions.map(r => `${r.reaction} by ${r.actor}`).join(', ')
      lines.push(`    Reactions: ${reactions}`)
    }
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  downloadBlob(blob, `${safeFilename(conv.title)}.txt`)
}

export function buildHtmlDocument(conv, selfName) {
  const messagesHtml = conv.messages.map(m => {
    const isSelf = m.senderName === selfName
    const sideClass = isSelf ? 'self' : 'other'
    const senderHtml = !isSelf ? `<div class="sender">${escapeHtml(m.senderName)}</div>` : ''

    if (m.isUnsent) {
      return `<div class="msg ${sideClass}"><div class="bubble deleted">[message deleted]</div></div>`
    }

    const media = mediaLabel(m)
    const content = m.content ? escapeHtml(m.content).replace(/\n/g, '<br>') : ''
    const reactionsHtml = m.reactions?.length
      ? `<div class="reactions">${m.reactions.map(r => `<span title="${escapeHtml(r.actor)}">${escapeHtml(r.reaction)}</span>`).join('')}</div>`
      : ''
    const tsHtml = `<div class="ts">${escapeHtml(formatTs(m.timestampMs))}</div>`
    const mediaHtml = media ? `<div class="media">${escapeHtml(media)}</div>` : ''

    return `<div class="msg ${sideClass}">${senderHtml}<div class="bubble">${content}${mediaHtml}</div>${reactionsHtml}${tsHtml}</div>`
  }).join('\n')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(conv.title)}</title>
<style>
* { box-sizing: border-box; }
body { font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif; margin: 0; padding: 24px; background: #fff; color: #1a1a1a; line-height: 1.4; max-width: 800px; margin: 0 auto; }
header { border-bottom: 1px solid #e5e5e5; padding-bottom: 16px; margin-bottom: 24px; }
header h1 { margin: 0 0 4px 0; font-size: 18px; }
header p { margin: 2px 0; font-size: 12px; color: #666; }
.msg { margin: 12px 0; max-width: 70%; }
.msg.self { margin-left: auto; text-align: right; }
.msg.other { margin-right: auto; }
.sender { font-size: 10px; color: #888; margin-bottom: 2px; padding: 0 12px; }
.bubble { display: inline-block; padding: 8px 12px; border-radius: 16px; text-align: left; white-space: pre-wrap; word-wrap: break-word; font-size: 14px; }
.msg.self .bubble { background: #2563eb; color: #fff; }
.msg.other .bubble { background: #e5e5e5; color: #1a1a1a; }
.bubble.deleted { background: #f5f5f5; color: #999; font-style: italic; }
.media { font-size: 11px; opacity: 0.75; margin-top: 4px; }
.reactions { font-size: 11px; margin-top: 2px; padding: 0 12px; }
.reactions span { display: inline-block; padding: 1px 6px; border-radius: 10px; background: #fff; border: 1px solid #ddd; margin-right: 2px; }
.ts { font-size: 9px; color: #aaa; margin-top: 2px; padding: 0 12px; }
@media print { body { padding: 12px; } .msg { page-break-inside: avoid; } }
</style>
</head>
<body>
<header>
<h1>${escapeHtml(conv.title)}</h1>
<p>Platform: ${escapeHtml(conv.platform)}</p>
<p>Participants: ${escapeHtml(conv.participants.join(', '))}</p>
<p>${conv.messages.length} messages · Exported ${escapeHtml(new Date().toLocaleString())}</p>
<p style="font-style:italic;opacity:0.6">Note: media files not embedded in export.</p>
</header>
<main>
${messagesHtml}
</main>
</body>
</html>`
}

export function exportHtml(conv, selfName) {
  const html = buildHtmlDocument(conv, selfName)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  downloadBlob(blob, `${safeFilename(conv.title)}.html`)
}

export function exportPdf(conv, selfName) {
  const html = buildHtmlDocument(conv, selfName)
  const win = window.open('', '_blank')
  if (!win) {
    throw new Error('Popup blocked. Allow popups for this site, then try again.')
  }
  win.document.open()
  win.document.write(html)
  win.document.close()

  const triggerPrint = () => {
    try {
      win.focus()
      win.print()
    } catch {
      // ignore
    }
  }

  if (win.document.readyState === 'complete') {
    setTimeout(triggerPrint, 200)
  } else {
    win.addEventListener('load', () => setTimeout(triggerPrint, 200))
    setTimeout(triggerPrint, 800) // fallback
  }
}
