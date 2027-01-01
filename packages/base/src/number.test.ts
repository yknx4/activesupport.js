import { expect, it } from 'vitest'
import './prototype/number.js'
import { toFs, numberToCurrency, numberToRounded, numberToDelimited, numberToPercentage, numberToPhone, numberToHuman, numberToHumanSize } from './number.js'

it('converts binary units, including fractions and negative values', () => {
  const n = -3.5
  const expected = [0,1,2,3,4,5,6,7].map(i => n * 2 ** (10 * i))
  expect([n.byte(), n.kilobyte(), n.megabyte(), n.gigabyte(), n.terabyte(), n.petabyte(), n.exabyte(), n.zettabyte()]).toEqual(expected)
  expect([n.bytes(), n.kilobytes(), n.megabytes(), n.gigabytes(), n.terabytes(), n.petabytes(), n.exabytes(), n.zettabytes()]).toEqual(expected)
  expect(n.inMilliseconds()).toBe(-3500)
})
it('handles zero and negative divisors', () => {
  expect((0).multipleOf(0)).toBe(true)
  expect((3).multipleOf(0)).toBe(false)
  expect((6).multipleOf(-3)).toBe(true)
  expect((5).multipleOf(2)).toBe(false)
})
it('applies English ordinals', () => {
  expect([-1,2,3,4,11,12,13,21,102,113].map(n => n.ordinalize())).toEqual(
    ['-1st','2nd','3rd','4th','11th','12th','13th','21st','102nd','113th'])
  expect((1).ordinal()).toBe('st')
})
it('formats numbers using Rails defaults and Intl options', () => {
  expect((1234).toFs()).toBe('1234')
  expect((1234).toFormattedS('currency')).toBe('$1,234.00')
  expect(toFs(2, 'currency', { currency: 'EUR' })).toBe('€2.00')
  expect(toFs(1234, 'percentage')).toBe('1234.000%')
  expect(toFs(1234.56789, 'delimited')).toBe('1,234.56789')
  expect(toFs(1234.56789, 'rounded')).toBe('1234.568')
  expect(toFs(1234, 'rounded')).toBe('1234.000')
  expect(toFs(5551234567, 'phone')).toBe('555-123-4567')
  expect(toFs(5551234, 'phone')).toBe('555-1234')
  expect(toFs(12345678901, 'phone')).toBe('1234-567-8901')
  expect(toFs(12345678, 'phone')).toBe('1-234-5678')
  expect(toFs(1234567, 'human')).toBe('1.23 Million')
  expect(toFs(-1, 'humanSize')).toBe('-1 Bytes')
  expect(toFs(1, 'humanSize')).toBe('1 Byte')
  expect(toFs(1023.5, 'humanSize')).toBe('1023 Bytes')
  expect(toFs(1536, 'humanSize')).toBe('1.5 KB')
  expect(toFs(-1578, 'humanSize')).toBe('-1.54 KB')
  expect(['KB','MB','GB','TB','PB','EB','ZB'].map((_, i) => toFs(1024 ** (i+1), 'humanSize')))
    .toEqual(['1 KB','1 MB','1 GB','1 TB','1 PB','1 EB','1 ZB'])
  expect(toFs(1024 ** 8, 'humanSize')).toBe('1,020 ZB')
})

it('supports NumberHelper precision, separators, grouping and phone options', () => {
  expect(numberToCurrency(-1234.5, { unit: '€', separator: ',', delimiter: '.' })).toBe('-€1.234,50')
  expect(numberToCurrency(5, { stripInsignificantZeros: true })).toBe('$5')
  expect(numberToDelimited(12345.67, { delimiter: '' })).toBe('12345.67')
  expect(numberToPercentage(1234.567, { precision: 2, delimiter: '_' })).toBe('1_234.57%')
  expect(numberToRounded(1.01, { significant: true, precision: 2 })).toBe('1.0')
  expect(numberToRounded(123.456, { precision: 0 })).toBe('123')
  expect(numberToHuman(1234.5, { precision: 2 })).toBe('1.2 Thousand')
  expect(numberToHumanSize(1234.5, { precision: 2, separator: ',' })).toBe('1,2 KB')
  expect(numberToPhone(' 0123456789 ', { areaCode: true, countryCode: 1, extension: '09', delimiter: '.' }))
    .toBe('+1.(012) 345.6789 x 09')
  expect(numberToPhone(5551234, { areaCode: true })).toBe('5551234')
  expect(numberToPhone(1234, { countryCode: '', extension: ' ' })).toBe('1234')
})

it('rejects unknown formats for JavaScript callers', () => {
  // @ts-expect-error Check the runtime guard as well as the TypeScript union.
  expect(() => (1).toFs('bad')).toThrow('Unknown number format')
})
