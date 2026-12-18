const MAILBOX_PATTERN = /^"?([^"<]*?)"?\s*<([^>]+)>$/

export const parseMailbox = (value: string) => {
  const trimmed = value.trim()
  const match = MAILBOX_PATTERN.exec(trimmed)
  if (match) return { name: match[1].trim(), address: match[2].trim() }
  return trimmed.includes('@') ? { name: '', address: trimmed } : { name: trimmed, address: '' }
}

export const initialOf = (text: string) => (Array.from(text.trim())[0] ?? '?').toUpperCase()
