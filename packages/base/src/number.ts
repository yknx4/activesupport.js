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

export { ordinal, ordinalize } from '../../ordinal.js'

type Format = 'currency' | 'percentage' | 'phone' | 'rounded' | 'delimited' | 'human' | 'humanSize'
export interface NumberOptions extends Intl.NumberFormatOptions {
  areaCode?: boolean
  countryCode?: string | number
  extension?: string | number
  delimiter?: string
  separator?: string
  precision?: number
  significant?: boolean
  stripInsignificantZeros?: boolean
}

export function numberToPhone(value: number | string, {
  areaCode = false, countryCode, extension, delimiter = '-',
}: NumberOptions = {}) {
  const pattern = areaCode ? /(\d{1,3})(\d{3})(\d{4})$/ : /(\d{0,3})(\d{3})(\d{4})$/
  const local = String(value).trim().replace(pattern, (_, area: string, prefix: string, line: string) => {
    const first = areaCode ? '(' + area + ') ' : area ? area + delimiter : ''
    return first + prefix + delimiter + line
  })
  const country = String(countryCode ?? '').trim()
  const ext = String(extension ?? '').trim()
  return (country ? '+' + country + delimiter : '') + local + (ext ? ' x ' + ext : '')
}

export function toFs(n: number, format?: Format, options: NumberOptions = {}) {
  if (format === undefined) return String(n)
  if (format === 'phone') return numberToPhone(n, options)
  const human = format === 'human' || format === 'humanSize'
  const { unit, delimiter, separator, precision = format === 'currency' ? 2 : 3,
    significant = human, stripInsignificantZeros = human, ...intl } = options
  const minimum = stripInsignificantZeros ? 0 : precision
  const digits = format === 'delimited' ? { maximumFractionDigits: 20 }
    : significant ? { minimumSignificantDigits: Math.max(1, minimum), maximumSignificantDigits: precision }
    : { minimumFractionDigits: minimum, maximumFractionDigits: precision }
  const render = (value: number, defaults: Intl.NumberFormatOptions) => {
    const parts = new Intl.NumberFormat('en-US', {
      ...defaults, ...digits, ...intl, ...(delimiter !== undefined && { useGrouping: !!delimiter }),
    }).formatToParts(value)
    return parts.map(part => {
      if (part.type === 'group') return delimiter ?? part.value
      if (part.type === 'decimal') return separator ?? part.value
      if (part.type === 'currency') return unit ?? part.value
      if (part.type === 'compact') return part.value.replace(/^[a-z]/, c => c.toUpperCase())
      return part.value
    }).join('')
  }
  switch (format) {
    case 'currency': return render(n, { style: 'currency', currency: 'USD' })
    case 'percentage': return render(n, { useGrouping: false }) + '%'
    case 'delimited': return render(n, {})
    case 'rounded': return render(n, { useGrouping: false })
    case 'human': return render(n, { notation: 'compact', compactDisplay: 'long' })
    case 'humanSize': {
      if (Math.abs(n) < 1024) return String(Math.trunc(n)) + (n === 1 ? ' Byte' : ' Bytes')
      const units = ['KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB']
      let i = 0
      let scaled = n / 1024
      while (Math.abs(scaled) >= 1024 && i < units.length - 1) {
        scaled /= 1024
        i++
      }
      return render(scaled, {}) + ' ' + units[i]
    }
    default: throw new RangeError('Unknown number format')
  }
}
export { toFs as toFormattedS }
export const numberToCurrency = (n: number, options?: NumberOptions) => toFs(n, 'currency', options)
export const numberToPercentage = (n: number, options?: NumberOptions) => toFs(n, 'percentage', options)
export const numberToDelimited = (n: number, options?: NumberOptions) => toFs(n, 'delimited', options)
export const numberToRounded = (n: number, options?: NumberOptions) => toFs(n, 'rounded', options)
export const numberToHuman = (n: number, options?: NumberOptions) => toFs(n, 'human', options)
export const numberToHumanSize = (n: number, options?: NumberOptions) => toFs(n, 'humanSize', options)
