import { Temporal } from 'temporal-polyfill'
import { shift } from './duration.util.js'

export const current = () => new Date()
export const yesterday = (date = current()) => shift(date, { days: 1 }, -1)
export const tomorrow = (date = current()) => shift(date, { days: 1 }, 1)
export function daysInMonth(month: number, year = current().getFullYear()) {
  return Temporal.PlainDate.from({ year, month, day: 1 }, { overflow: 'reject' }).daysInMonth
}
export function daysInYear(year = current().getFullYear()) {
  return Temporal.PlainDate.from({ year, month: 1, day: 1 }).daysInYear
}
export const rfc3339 = (text: string) => new Date(Temporal.Instant.from(text).epochMilliseconds)
