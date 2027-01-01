import { install } from '../../shared.js'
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

const methods = {
  reverse(this: string) { return Array.from(this).toReversed().join('') },
  remove(this: string, ...patterns: (string | RegExp)[]) {
    return patterns.reduce<string>((s, p) => typeof p === 'string'
      ? s.split(p).join('')
      : s.replace(globalPattern(p), ''), this)
  },
  squish(this: string) { return this.trim().replace(/\s+/g, ' ') },
  exclude(this: string, value: string) { return !this.includes(value) },
  stripHeredoc(this: string) {
    const lines = this.split('\n')
    const widths = lines.filter(line => line.trim()).map(line => line.search(/[^ \t]/))
    const width = widths.reduce((a, b) => Math.min(a, b), Infinity)
    return lines.map(line => line.slice(0, width).trim() ? line : line.slice(width)).join('\n')
  },
  truncate(this: string, length: number, { omission = '...', separator }: OmissionOptions = {}) {
    const chars = Array.from(this)
    if (chars.length <= length) return this
    const room = length - Array.from(omission).length
    if (room <= 0) return omission
    let end = chars.slice(0, room).join('').length
    if (typeof separator === 'string') {
      const pos = this.lastIndexOf(separator, end)
      if (pos >= 0) end = pos
    } else if (separator) {
      const max = end
      for (const match of this.matchAll(globalPattern(separator))) {
        if (match.index > max) break
        end = match.index
      }
    }
    return this.slice(0, end) + omission
  },
  truncateWords(this: string, count: number, { omission = '...', separator = /\s+/ }: OmissionOptions = {}) {
    if (typeof separator === 'string') {
      const parts = this.split(separator)
      return parts.length <= count ? this : parts.slice(0, count).join(separator) + omission
    }
    let words = 0
    for (const match of this.matchAll(globalPattern(separator))) {
      if (++words === count) return this.slice(0, match.index) + omission
    }
    return this
  },
  truncateBytes(this: string, length: number, { omission = '…' } = {}) {
    const encoder = new TextEncoder()
    const size = (s: string) => encoder.encode(s).length
    if (size(this) <= length) return this
    let remaining = length - size(omission)
    if (remaining < 0) throw new RangeError('omission exceeds byte limit')
    let result = ''
    for (const { segment } of new Intl.Segmenter().segment(this)) {
      remaining -= size(segment)
      if (remaining < 0) break
      result += segment
    }
    return result + omission
  },
  indent(this: string, amount: number, indentString = detectIndentation(this), indentEmptyLines = false) {
    const prefix = indentString.repeat(amount)
    return this.split('\n').map(line => line || indentEmptyLines ? prefix + line : '').join('\n')
  },
  to(this: string, position: number) {
    const chars = Array.from(this)
    return chars.slice(0, Math.max(0, (position < 0 ? chars.length + position : position) + 1)).join('')
  },
  from(this: string, position: number) {
    const chars = Array.from(this)
    return Math.abs(position) > chars.length ? undefined : chars.slice(position).join('')
  },
  first(this: string, limit = 1) { return Array.from(this).slice(0, limitOf(limit)).join('') },
  last(this: string, limit = 1) {
    const chars = Array.from(this)
    return chars.slice(Math.max(0, chars.length - limitOf(limit))).join('')
  },
  chomp(this: string, separator?: string) {
    if (separator === undefined) return this.replace(/\r?\n$|\r$/, '')
    if (separator === '') return this.replace(/(\r?\n)+$/, '')
    return this.endsWith(separator) ? this.slice(0, -separator.length) : this
  },
  center(this: string, width: number, pad?: string) {
    return this.padStart((width + this.length) / 2, pad).padEnd(width, pad)
  },
  hex(this: string) { return Number.parseInt(this, 16) || 0 },
  oct(this: string) { return Number.parseInt(this, 8) || 0 },
  lines(this: string, separator = '\n') { return this.split(separator) },
  ljust(this: string, width: number, pad?: string) { return this.padEnd(width, pad) },
  rjust(this: string, width: number, pad?: string) { return this.padStart(width, pad) },
}

type StringHelpers = typeof methods
declare global {
  interface String extends StringHelpers {}
}
install(String.prototype, methods)
