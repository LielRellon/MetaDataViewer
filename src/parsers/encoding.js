export function fixEncoding(str) {
  if (typeof str !== 'string') return str
  try {
    return decodeURIComponent(escape(str))
  } catch {
    return str
  }
}
