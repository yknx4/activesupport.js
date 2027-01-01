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

export function reverse(text: string) { return Array.from(text).toReversed().join('') }

export function remove(text: string, ...patterns: (string | RegExp)[]) {
  return patterns.reduce<string>((s, p) => typeof p === 'string'
    ? s.split(p).join('')
    : s.replace(globalPattern(p), ''), text)
}

export function squish(text: string) { return text.trim().replace(/\s+/g, ' ') }

export function exclude(text: string, value: string) { return !text.includes(value) }

export function stripHeredoc(text: string) {
  const rows = text.split('\n')
  const widths = rows.filter(line => line.trim()).map(line => line.search(/[^ \t]/))
  const width = widths.reduce((a, b) => Math.min(a, b), Infinity)
  return rows.map(line => line.slice(0, width).trim() ? line : line.slice(width)).join('\n')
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
  if (typeof separator === 'string') {
    const parts = text.split(separator)
    return parts.length <= count ? text : parts.slice(0, count).join(separator) + omission
  }
  let words = 0
  for (const match of text.matchAll(globalPattern(separator))) {
    if (++words === count) return text.slice(0, match.index) + omission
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
