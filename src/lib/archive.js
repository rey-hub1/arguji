const ARCHIVE_KEY = 'arguji.archive'
const SEQ_KEY = 'arguji.caseSeq'
const MAX_ENTRIES = 50

export function nextCaseNumber() {
  const seq = Number(localStorage.getItem(SEQ_KEY) ?? '0') + 1
  localStorage.setItem(SEQ_KEY, String(seq))
  const year = new Date().getFullYear()
  return `No. ${String(seq).padStart(3, '0')}/ARG/${year}`
}

export function loadArchive() {
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Upsert by id (round 2 memperbarui entri ronde 1 yang sama, bukan menambah baris baru).
export function saveCase(entry) {
  const archive = loadArchive()
  const idx = archive.findIndex((c) => c.id === entry.id)
  if (idx >= 0) archive[idx] = entry
  else archive.unshift(entry)
  const trimmed = archive.slice(0, MAX_ENTRIES)
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify(trimmed))
  return trimmed
}
