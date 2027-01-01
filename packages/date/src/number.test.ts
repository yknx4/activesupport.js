import { expect, it, vi } from 'vitest'
import './prototype/number.js'
import { Duration } from './duration.util.js'

it('exports singular and plural duration constructors', () => {
  const n = 2
  const expected = [{milliseconds:2},{seconds:2},{minutes:2},{hours:2},{days:2},{weeks:2},{weeks:4},{months:2},{years:2}]
  expect([n.millisecond(),n.second(),n.minute(),n.hour(),n.day(),n.week(),n.fortnight(),n.month(),n.year()].map(d=>d.parts)).toEqual(expected)
  expect([n.milliseconds(),n.seconds(),n.minutes(),n.hours(),n.days(),n.weeks(),n.fortnights(),n.months(),n.years()].map(d=>d.parts)).toEqual(expected)
})
it('uses an explicit or current reference date', () => {
  vi.useFakeTimers()
  try {
    const date = new Date(2024,0,31)
    vi.setSystemTime(date)
    const month = (1).month()
    expect(month.ago()).toEqual(new Date(2023,11,31))
    expect(month.until()).toEqual(new Date(2023,11,31))
    expect(month.fromNow()).toEqual(new Date(2024,1,29))
    expect(month.since(new Date(2024,1,1))).toEqual(new Date(2024,2,1))
    expect((1.5).seconds().until(new Date(0))).toEqual(new Date(-1500))
    expect((15).milliseconds().since(new Date(0))).toEqual(new Date(15))
  } finally { vi.useRealTimers() }
})

it('uses mean year and month lengths only in scalar conversions', () => {
  expect((1).year().inSeconds()).toBe(31556952)
  expect((2).months().inSeconds()).toBe(5259492)
  expect((2).weeks().inDays()).toBe(14)
  expect((14).days().inWeeks()).toBe(2)
  expect((6).hours().inMinutes()).toBe(360)
  expect((30).minutes().inHours()).toBe(0.5)
  expect((1).year().inMonths()).toBe(12)
  expect((6).months().inYears()).toBe(0.5)
  expect((-1.5).seconds().inSeconds()).toBe(-1)
  expect((250).milliseconds().value).toBe(0.25)
})
it('parses and formats ISO durations and supports before and after', () => {
  const text = 'P1Y2M3W4DT5H6M7.008S'
  expect(Duration.parse(text).iso8601()).toBe(text)
  expect((1.5).seconds().iso8601()).toBe('PT1.5S')
  expect((2).days().iso8601()).toBe('P2D')
  expect((1).minute().after(new Date(0))).toEqual(new Date(60000))
  expect((1).minute().before(new Date(0))).toEqual(new Date(-60000))
  expect(() => Duration.parse('invalid')).toThrow(RangeError)
})
