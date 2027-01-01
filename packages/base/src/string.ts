import { detectIndentation } from './string.util.js'

export interface OmissionOptions {
  omission?: string
  separator?: string | RegExp
}

function globalPattern(pattern: RegExp): RegExp {
  return new RegExp(pattern.source, pattern.global ? pattern.flags : pattern.flags + 'g')
}

function limitOf(n: number): number {
  if (n < 0) throw new RangeError('negative limit')
  return n
}

// oxlint-disable-next-line unicorn/no-array-reverse -- A fresh array works in browsers predating toReversed.
export function reverse(text: string) { return Array.from(text).reverse().join('') }

export function remove(text: string, ...patterns: (string | RegExp)[]) {
  return patterns.reduce<string>((s, p) => typeof p === 'string'
    ? s.split(p).join('')
    : s.replace(globalPattern(p), ''), text)
}

export function squish(text: string) { return text.trim().replace(/\s+/g, ' ') }

export function exclude(text: string, value: string) { return !text.includes(value) }

export function stripHeredoc(text: string) {
  const rows = text.split('\n')
  // Rails removes the lexicographically smallest indent, including its exact mix of tabs and spaces.
  let prefix: string | undefined
  for (const row of rows) {
    const leading = row.match(/^[ \t]*(?=\S)/)?.[0]
    if (leading !== undefined && (prefix === undefined || leading < prefix)) prefix = leading
  }
  if (!prefix) return text
  const indentation = prefix
  return rows.map(row => row.startsWith(indentation) ? row.slice(indentation.length) : row).join('\n')
}

export function truncate(text: string, length: number, { omission = '...', separator }: OmissionOptions = {}) {
  const chars = Array.from(text)
  if (chars.length <= length) return text
  const room = length - Array.from(omission).length
  if (room <= 0) return omission
  let end = chars.slice(0, room).join('').length
  if (typeof separator === 'string') {
    const pos = text.lastIndexOf(separator, end)
    if (pos >= 0) end = pos
  } else if (separator) {
    const max = end
    for (const match of text.matchAll(globalPattern(separator))) {
      if (match.index > max) break
      end = match.index
    }
  }
  return text.slice(0, end) + omission
}

export function truncateWords(text: string, count: number, { omission = '...', separator = /\s+/ }: OmissionOptions = {}) {
  const pattern = typeof separator === 'string' ? separator : globalPattern(separator)
  let start = 0
  for (let word = 1; word <= count && start < text.length; word++) {
    // Rails requires at least one character before each separator.
    const next = start + ((text.codePointAt(start) ?? 0) > 0xffff ? 2 : 1)
    if (typeof pattern === 'string') {
      const index = text.indexOf(pattern, next)
      if (index < 0) break
      if (word === count) return text.slice(0, index) + omission
      start = index + pattern.length
    } else {
      pattern.lastIndex = next
      const match = pattern.exec(text)
      if (!match) break
      if (word === count) return text.slice(0, match.index) + omission
      start = pattern.lastIndex
    }
  }
  return text
}

export function truncateBytes(text: string, length: number, { omission = '…' } = {}) {
  const encoder = new TextEncoder()
  const size = (s: string) => encoder.encode(s).length
  if (size(text) <= length) return text
  let remaining = length - size(omission)
  if (remaining < 0) throw new RangeError('omission exceeds byte limit')
  let result = ''
  for (const { segment } of new Intl.Segmenter().segment(text)) {
    remaining -= size(segment)
    if (remaining < 0) break
    result += segment
  }
  return result + omission
}

export function indent(text: string, amount: number, indentString = detectIndentation(text), indentEmptyLines = false) {
  const prefix = indentString.repeat(amount)
  return text.split('\n').map(line => line || indentEmptyLines ? prefix + line : '').join('\n')
}

export function to(text: string, position: number) {
  const chars = Array.from(text)
  return chars.slice(0, Math.max(0, (position < 0 ? chars.length + position : position) + 1)).join('')
}

export function from(text: string, position: number) {
  const chars = Array.from(text)
  return Math.abs(position) > chars.length ? undefined : chars.slice(position).join('')
}

export function first(text: string, limit = 1) { return Array.from(text).slice(0, limitOf(limit)).join('') }

export function last(text: string, limit = 1) {
  const chars = Array.from(text)
  return chars.slice(Math.max(0, chars.length - limitOf(limit))).join('')
}

export function chomp(text: string, separator?: string) {
  if (separator === undefined) return text.replace(/\r?\n$|\r$/, '')
  if (separator === '') return text.replace(/(\r?\n)+$/, '')
  return text.endsWith(separator) ? text.slice(0, -separator.length) : text
}

export function center(text: string, width: number, pad?: string) {
  return text.padStart((width + text.length) / 2, pad).padEnd(width, pad)
}

export function hex(text: string) { return Number.parseInt(text, 16) || 0 }

export function oct(text: string) { return Number.parseInt(text, 8) || 0 }

export function lines(text: string, separator = '\n') { return text.split(separator) }

export function ljust(text: string, width: number, pad?: string) { return text.padEnd(width, pad) }

export function rjust(text: string, width: number, pad?: string) { return text.padStart(width, pad) }
