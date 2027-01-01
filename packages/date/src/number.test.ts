import { expect, it, vi } from 'vitest'
import './prototype/number.js'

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
