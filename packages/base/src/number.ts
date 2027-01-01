export const bytes = (n: number) => n
export const kilobytes = (n: number) => n * 1024
export const megabytes = (n: number) => n * 1024 ** 2
export const gigabytes = (n: number) => n * 1024 ** 3
export const terabytes = (n: number) => n * 1024 ** 4
export const petabytes = (n: number) => n * 1024 ** 5
export const exabytes = (n: number) => n * 1024 ** 6
export const zettabytes = (n: number) => n * 1024 ** 7
export {
  bytes as byte, kilobytes as kilobyte, megabytes as megabyte, gigabytes as gigabyte,
  terabytes as terabyte, petabytes as petabyte, exabytes as exabyte, zettabytes as zettabyte,
}
export const inMilliseconds = (n: number) => n * 1000
export const multipleOf = (n: number, divisor: number) => divisor === 0 ? n === 0 : n % divisor === 0

const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th', zero: 'th', many: 'th' }
export function ordinal(n: number) {
  return suffix[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]
}
export const ordinalize = (n: number) => String(n) + ordinal(n)

type Format = 'currency' | 'percentage' | 'phone' | 'rounded' | 'delimited' | 'human' | 'humanSize'
export function toFs(n: number, format?: Format, options: Intl.NumberFormatOptions = {}) {
  const render = (defaults: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat('en-US', { ...defaults, ...options }).format(n)
  if (format === undefined) return String(n)
  switch (format) {
    case 'currency': return render({ style: 'currency', currency: 'USD' })
    case 'percentage': return render({ useGrouping: false, minimumFractionDigits: 3 }) + '%'
    case 'delimited': return render({ maximumFractionDigits: 20 })
    case 'rounded': return render({ useGrouping: false, minimumFractionDigits: 3 })
    case 'phone': return String(n).replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3').replace(/^(\d{3})(\d{4})$/, '$1-$2')
    case 'human': return render({ notation: 'compact', compactDisplay: 'long', maximumSignificantDigits: 3 })
      .replace(/\b[a-z]/g, c => c.toUpperCase())
    case 'humanSize': {
      if (Math.abs(n) < 1024) return String(Math.trunc(n)) + (Math.abs(n) === 1 ? ' Byte' : ' Bytes')
      const units = ['KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB']
      let i = 0
      let scaled = n / 1024
      while (Math.abs(scaled) >= 1024 && i < units.length - 1) {
        scaled /= 1024
        i++
      }
      return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3, ...options }).format(scaled) + ' ' + units[i]
    }
    default: throw new RangeError("Unknown number format")
  }
}
export { toFs as toFormattedS }
