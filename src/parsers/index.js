import JSZip from 'jszip'
import { parseFacebook } from './facebook.js'
import { parseInstagram } from './instagram.js'
import { parseFacebookHtml } from './facebookHtml.js'

function normPath(p) {
  return p.replace(/\\/g, '/').replace(/^\/+/, '')
}

function buildMapFromZip(zip) {
  const map = new Map()
  zip.forEach((relativePath, file) => {
    if (!file.dir) map.set(normPath(relativePath), () => file.async('arraybuffer'))
  })
  return map
}

function buildMapFromFiles(files) {
  const map = new Map()
  for (const file of files) {
    const path = normPath(file.webkitRelativePath || file.name)
    map.set(path, () => file.arrayBuffer())
  }
  return map
}

function detectFormat(fileMap) {
  const paths = [...fileMap.keys()]
  const hasIgJson = paths.some(p => /your_instagram_activity\/messages\/inbox\/.*\.json$/.test(p))
  if (hasIgJson) return 'instagram-json'
  const hasFbJson = paths.some(p => /messages\/inbox\/.*\.json$/.test(p))
  if (hasFbJson) return 'facebook-json'
  const hasFbHtml = paths.some(p => /messages\/inbox\/.*\.html$/.test(p))
  if (hasFbHtml) return 'facebook-html'

  console.warn('Format detection failed. Sample paths:')
  console.warn(paths.slice(0, 30))
  const msgPaths = paths.filter(p => /messages?/i.test(p)).slice(0, 30)
  if (msgPaths.length) {
    console.warn('Paths containing "message":')
    console.warn(msgPaths)
  }
  console.warn(`Total files: ${paths.length}`)
  return null
}

function createResolver(fileMap) {
  const index = new Map()
  for (const [path, reader] of fileMap) {
    index.set(path, reader)
    // Index by tail starting at the messages root, regardless of platform prefix.
    let m = path.match(/(messages\/inbox\/.+)$/)
    if (m) index.set(m[1], reader)
    m = path.match(/(your_instagram_activity\/messages\/inbox\/.+)$/)
    if (m) index.set(m[1], reader)
    m = path.match(/(your_facebook_activity\/messages\/.+)$/)
    if (m) index.set(m[1], reader)
    m = path.match(/(messages\/.+)$/)
    if (m) index.set(m[1], reader)
  }
  return async function resolve(uri) {
    if (!uri) return null
    const normalized = normPath(uri)
    // Try multiple lookup strategies
    let reader = index.get(normalized) || index.get(uri)
    if (!reader) {
      // Strip common prefixes
      const stripped = normalized.replace(/^your_(facebook|instagram)_activity\//, '')
      reader = index.get(stripped)
    }
    if (!reader) {
      // Last resort: scan for a path ending with the basename
      const base = normalized.split('/').pop()
      for (const [path, r] of index) {
        if (path.endsWith('/' + base) || path === base) { reader = r; break }
      }
    }
    if (!reader) return null
    return reader()
  }
}

export async function parseFileMap(fileMap) {
  const format = detectFormat(fileMap)
  let conversations
  if (format === 'instagram-json') conversations = await parseInstagram(fileMap)
  else if (format === 'facebook-json') conversations = await parseFacebook(fileMap)
  else if (format === 'facebook-html') conversations = await parseFacebookHtml(fileMap)
  else throw new Error('Unrecognized export format. Expected Facebook (JSON or HTML) or Instagram (JSON) export.')

  const resolver = createResolver(fileMap)
  for (const conv of conversations) conv.resolveMedia = resolver
  return conversations
}

const MAX_ZIP_BYTES = 1.8 * 1024 * 1024 * 1024 // 1.8 GB safety threshold

export async function parseZipFile(file) {
  if (file.size > MAX_ZIP_BYTES) {
    const gb = (file.size / 1024 / 1024 / 1024).toFixed(2)
    throw new Error(
      `ZIP is ${gb} GB — too large for in-browser ArrayBuffer (browser limit ~2 GB). ` +
      `Extract the ZIP first (double-click on macOS), then drop the extracted folder.`,
    )
  }
  let zip
  try {
    zip = await JSZip.loadAsync(file)
  } catch (err) {
    if (/could not be read|NotReadableError/i.test(err.message || '')) {
      throw new Error(
        `Cannot read ZIP (${(file.size / 1024 / 1024).toFixed(0)} MB). ` +
        `If file is in iCloud/Dropbox, download it locally first. ` +
        `Or extract the ZIP and drop the extracted folder instead.`,
      )
    }
    throw err
  }
  return parseFileMap(buildMapFromZip(zip))
}

export async function parseFileList(files) {
  const zips = files.filter(f => f.name.endsWith('.zip') || f.type === 'application/zip')
  const nonZips = files.filter(f => !f.name.endsWith('.zip') && f.type !== 'application/zip')

  const all = []
  for (const zipFile of zips) all.push(...await parseZipFile(zipFile))
  if (nonZips.length > 0) all.push(...await parseFileMap(buildMapFromFiles(nonZips)))

  if (!all.length) throw new Error('No conversations found in the provided files.')
  return all
}
