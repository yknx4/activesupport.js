import { expect, it } from 'vitest'
import './prototype/string.js'

it('parses local dates, zone names, and ISO instants with offsets', () => {
  expect('1994-02-11'.toDate()).toEqual(new Date(1994,1,11))
  expect('1994-02-11T00:00:00-06:00'.toDateTime().epochMilliseconds).toBe(Date.UTC(1994,1,11,6))
  expect('1994-02-11T08:00:00+0200'.toTime('UTC').hour).toBe(6)
  expect('1994-02-11T00:00Z'.toTime('America/New_York').hour).toBe(19)
  expect('2024-03-10T02:30:00'.inTimeZone('America/New_York').hour).toBe(3)
  expect('2024-03-11'.toDate('America/New_York')).toEqual(new Date(Date.UTC(2024,2,11,4)))
  expect(() => '2023-02-29'.toDate()).toThrow(RangeError)
  expect(() => 'invalid'.toTime()).toThrow(RangeError)
})
