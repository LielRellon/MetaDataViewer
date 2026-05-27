import { useState, useRef } from 'react'
import useStore from '../store/useStore'
import { parseFileList, parseZipFile, parseFileMap } from '../parsers/index.js'

function normPath(p) {
  return p.replace(/\\/g, '/').replace(/^\/+/, '')
}

async function traverseEntryToMap(entry, map, prefix = '') {
  if (entry.isFile) {
    // Skip macOS junk + hidden files
    if (entry.name === '.DS_Store' || entry.name.startsWith('._')) return
    try {
      const file = await new Promise((res, rej) => entry.file(res, rej))
      const path = normPath(prefix + entry.name)
      map.set(path, async () => {
        try {
          return await file.arrayBuffer()
        } catch (err) {
          console.warn(`Skipped unreadable file: ${path}`, err)
          throw err
        }
      })
    } catch (err) {
      console.warn(`Skipped unreadable entry: ${prefix}${entry.name}`, err)
    }
  } else if (entry.isDirectory) {
    const reader = entry.createReader()
    let batch
    do {
      try {
        batch = await new Promise((res, rej) => reader.readEntries(res, rej))
      } catch (err) {
        console.warn(`Skipped unreadable directory: ${prefix}${entry.name}`, err)
        return
      }
      for (const child of batch) {
        await traverseEntryToMap(child, map, prefix + entry.name + '/')
      }
    } while (batch.length > 0)
  }
}

export default function DropZone() {
  const [dragging, setDragging] = useState(false)
  const zipInputRef = useRef(null)
  const folderInputRef = useRef(null)

  const addConversations = useStore(s => s.addConversations)
  const setLoading = useStore(s => s.setLoading)
  const setError = useStore(s => s.setError)

  async function load(fn) {
    setLoading(true, 'Parsing export...')
    try {
      await fn()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function processFiles(files) {
    await load(async () => {
      const convos = await parseFileList(Array.from(files))
      addConversations(convos)
    })
  }

  async function handleDrop(e) {
    e.preventDefault()
    setDragging(false)

    const items = [...(e.dataTransfer.items ?? [])]
    if (!items.length) return

    await load(async () => {
      const dirMap = new Map()
      const zipFiles = []

      for (const item of items) {
        const entry = item.webkitGetAsEntry?.()
        if (!entry) continue
        if (entry.isDirectory) {
          await traverseEntryToMap(entry, dirMap, '')
        } else if (entry.name.endsWith('.zip')) {
          const file = item.getAsFile()
          if (file) zipFiles.push(file)
        }
      }

      const all = []
      if (dirMap.size > 0) all.push(...await parseFileMap(dirMap))
      for (const zip of zipFiles) all.push(...await parseZipFile(zip))

      if (!all.length) throw new Error('No conversations found in dropped files.')
      addConversations(all)
    })
  }

  return (
    <div
      className={[
        'flex flex-col items-center justify-center flex-1 h-full gap-5 p-8 m-3 rounded-xl border-2 border-dashed transition-colors',
        dragging
          ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/20'
          : 'border-gray-200 dark:border-gray-700',
      ].join(' ')}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-gray-300 dark:text-gray-600"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>

      <div className="text-center">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Drop your Meta export here
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          ZIP file or extracted folder
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Facebook or Instagram
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => zipInputRef.current?.click()}
          className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Choose ZIP
        </button>
        <button
          onClick={() => folderInputRef.current?.click()}
          className="px-3 py-1.5 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          Choose Folder
        </button>
      </div>

      <input
        ref={zipInputRef}
        type="file"
        accept=".zip"
        multiple
        className="hidden"
        onChange={e => processFiles(e.target.files)}
      />
      <input
        ref={folderInputRef}
        type="file"
        {...{ webkitdirectory: '' }}
        className="hidden"
        onChange={e => processFiles(e.target.files)}
      />
    </div>
  )
}
