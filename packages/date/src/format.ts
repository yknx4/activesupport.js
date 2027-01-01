import { ordinalize } from '../../ordinal.js'

export type Format = 'db' | 'inspect' | 'number' | 'time' | 'short' | 'long' | 'longOrdinal'
  | 'rfc822' | 'rfc2822' | 'iso8601' | 'nsec' | 'usec'

const pad = (n: number, digits = 2) => String(n).padStart(digits, '0')

export function formattedOffset(date: Date, colon = true, utcLabel?: string) {
  const offset = -date.getTimezoneOffset()
  if (offset === 0 && utcLabel !== undefined) return utcLabel
  const minutes = Math.abs(offset)
  return (offset < 0 ? '-' : '+') + pad(Math.floor(minutes / 60)) + (colon ? ':' : '') + pad(minutes % 60)
}

export function toFs(date: Date, format: Format = 'iso8601', { dateOnly = false } = {}) {
  const year = pad(date.getFullYear(), 4)
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const iso = year + '-' + month + '-' + day
  const hm = pad(date.getHours()) + ':' + pad(date.getMinutes())
  const time = hm + ':' + pad(date.getSeconds())
  const short = day + ' ' + date.toLocaleString('en-US', { month: 'short' })
  const fraction = pad(date.getMilliseconds(), 3)
  switch (format) {
    case 'db': return dateOnly ? iso : iso + ' ' + time
    case 'inspect': return dateOnly ? iso : iso + ' ' + time + '.' + fraction + '000000 ' + formattedOffset(date, false)
    case 'number':
    case 'usec':
    case 'nsec': {
      const digits = year + month + day
      if (dateOnly) return digits
      const extra = format === 'number' ? '' : fraction + (format === 'usec' ? '000' : '000000')
      return digits + time.replace(/:/g, '') + extra
    }
    case 'time': return hm
    case 'short': return dateOnly ? short : short + ' ' + hm
    case 'long':
    case 'longOrdinal': {
      const label = date.toLocaleString('en-US', { month: 'long' })
      const value = format === 'long' ? day : ordinalize(date.getDate())
      return label + ' ' + value + ', ' + year + (dateOnly ? '' : ' ' + hm)
    }
    case 'rfc822':
    case 'rfc2822': {
      const text = short + ' ' + year
      if (dateOnly) return text
      return date.toLocaleString('en-US', { weekday: 'short' }) + ', ' + text + ' ' + time + ' ' + formattedOffset(date, false)
    }
    case 'iso8601': return dateOnly ? iso : iso + 'T' + time + formattedOffset(date)
    default: throw new RangeError('Unknown date format')
  }
}
export { toFs as toFormattedS }
export const xmlschema = (date: Date) => toFs(date, 'iso8601')
export const readableInspect = (date: Date) =>
  date.toLocaleString('en-US', { weekday: 'short' }) + ', ' + toFs(date, 'rfc822', { dateOnly: true })
