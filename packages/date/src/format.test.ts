import { expect, it } from 'vitest'
import './prototype/format.js'

it('formats dates separately from local times', () => {
  const d = new Date(2024,0,2,4,5,6,7)
  const only = { dateOnly: true }
  expect(d.toFs('db', only)).toBe('2024-01-02')
  expect(d.toFs('inspect', only)).toBe('2024-01-02')
  expect(d.toFs('iso8601', only)).toBe('2024-01-02')
  expect(d.toFs('number', only)).toBe('20240102')
  expect(d.toFs('short', only)).toBe('02 Jan')
  expect(d.toFs('long', only)).toBe('January 02, 2024')
  expect(d.toFs('longOrdinal', only)).toBe('January 2nd, 2024')
  expect(d.toFs('rfc2822', only)).toBe('02 Jan 2024')
  expect(d.readableInspect()).toBe('Tue, 02 Jan 2024')
  expect(d.toFs('db')).toBe('2024-01-02 04:05:06')
  expect(d.toFs('time')).toBe('04:05')
  expect(d.toFs('number')).toBe('20240102040506')
  expect(d.toFs('nsec')).toBe('20240102040506007000000')
  expect(d.toFs('usec')).toBe('20240102040506007000')
  expect(d.toFs('short')).toBe('02 Jan 04:05')
  expect(d.toFs('long')).toBe('January 02, 2024 04:05')
  expect(d.toFormattedS('longOrdinal')).toBe('January 2nd, 2024 04:05')
  expect(d.toFs('inspect')).toBe('2024-01-02 04:05:06.007000000 ' + d.formattedOffset(false))
  expect(d.toFs('rfc822')).toBe('Tue, 02 Jan 2024 04:05:06 ' + d.formattedOffset(false))
  expect(d.toFs()).toBe('2024-01-02T04:05:06' + d.formattedOffset())
  expect(d.xmlschema()).toBe(d.toFs())
})
it('renders positive, negative and zero offsets including fractional hours', () => {
  const date = new Date(0)
  date.getTimezoneOffset = () => -345
  expect(date.formattedOffset()).toBe('+05:45')
  date.getTimezoneOffset = () => 210
  expect(date.formattedOffset(false,'UTC')).toBe('-0330')
  date.getTimezoneOffset = () => 0
  expect(date.formattedOffset()).toBe('+00:00')
  expect(date.formattedOffset(true,'UTC')).toBe('UTC')
})

it('rejects unknown formats for JavaScript callers', () => {
  // @ts-expect-error Check the runtime guard as well as the TypeScript union.
  expect(() => new Date(0).toFs('bad')).toThrow('Unknown date format')
})
