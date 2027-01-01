import { Duration, shift, toDateTime, type Units } from './duration.util.js'
import { tomorrow, yesterday } from './calendar.js'

export { toDateTime, toDateTime as inTimeZone, toDateTime as toTime, yesterday, tomorrow }
export const utc = (date: Date) => new Date(date)
export type Delta = Units | Duration | number
function units(delta: Delta): Units {
  if (typeof delta === 'number') return { seconds: delta }
  return delta instanceof Duration ? delta.parts : delta
}
export const advance = (date: Date, delta: Delta) => shift(date, units(delta), 1)
export const ago = (date: Date, delta: Delta) => shift(date, units(delta), -1)
export { advance as since, advance as in }
export const daysAgo = (date: Date, days: number) => ago(date, { days })
export const daysSince = (date: Date, days: number) => advance(date, { days })
export const weeksAgo = (date: Date, weeks: number) => ago(date, { weeks })
export const weeksSince = (date: Date, weeks: number) => advance(date, { weeks })
export const monthsAgo = (date: Date, months: number) => ago(date, { months })
export const monthsSince = (date: Date, months: number) => advance(date, { months })
export const yearsAgo = (date: Date, years: number) => ago(date, { years })
export const yearsSince = (date: Date, years: number) => advance(date, { years })
export const nextDay = (date: Date, n = 1) => daysSince(date, n)
export const prevDay = (date: Date, n = 1) => daysAgo(date, n)
export const nextMonth = (date: Date, n = 1) => monthsSince(date, n)
export const prevMonth = (date: Date, n = 1) => monthsAgo(date, n)
export const nextQuarter = (date: Date) => monthsSince(date, 3)
export const prevQuarter = (date: Date) => monthsAgo(date, 3)
export const nextYear = (date: Date, n = 1) => yearsSince(date, n)
export const prevYear = (date: Date, n = 1) => yearsAgo(date, n)
export { prevMonth as lastMonth, prevQuarter as lastQuarter, prevYear as lastYear }

interface Changes {
  year?: number
  month?: number
  day?: number
  hour?: number
  minute?: number
  second?: number
  millisecond?: number
}
export function change(date: Date, fields: Changes) {
  const { hour, minute, second } = fields
  const reset = hour !== undefined ? { minute: 0, second: 0, millisecond: 0 }
    : minute !== undefined ? { second: 0, millisecond: 0 }
    : second !== undefined ? { millisecond: 0 } : {}
  return new Date(toDateTime(date).with({ ...reset, ...fields }).epochMilliseconds)
}

export const beginningOfMinute = (date: Date) => change(date, { second: 0 })
export const beginningOfHour = (date: Date) => change(date, { minute: 0 })
export const beginningOfDay = (date: Date) => new Date(toDateTime(date).startOfDay().epochMilliseconds)
export const middleOfDay = (date: Date) => change(date, { hour: 12 })
export const beginningOfMonth = (date: Date) => change(date, { day: 1, hour: 0 })
export const quarter = (date: Date) => Math.floor(date.getMonth() / 3) + 1
export const beginningOfQuarter = (date: Date) => change(date, { month: quarter(date) * 3 - 2, day: 1, hour: 0 })
export const beginningOfYear = (date: Date) => change(date, { month: 1, day: 1, hour: 0 })
export const endOfMinute = (date: Date) => change(date, { second: 59, millisecond: 999 })
export const endOfHour = (date: Date) => change(date, { minute: 59, second: 59, millisecond: 999 })
export const endOfDay = (date: Date) => change(date, { hour: 23, minute: 59, second: 59, millisecond: 999 })
export const endOfMonth = (date: Date) => endOfDay(change(date, { day: toDateTime(date).daysInMonth }))
export const endOfQuarter = (date: Date) => endOfMonth(change(date, { month: quarter(date) * 3 }))
export const endOfYear = (date: Date) => endOfDay(change(date, { month: 12, day: 31 }))

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6
export function daysToWeekStart(date: Date, start: Weekday = 1) {
  return (date.getDay() - start + 7) % 7
}
export const beginningOfWeek = (date: Date, start?: Weekday) => beginningOfDay(daysAgo(date, daysToWeekStart(date, start)))
export const endOfWeek = (date: Date, start?: Weekday) => endOfDay(daysSince(date, 6 - daysToWeekStart(date, start)))
export const monday = (date: Date) => beginningOfWeek(date)
export const sunday = (date: Date) => endOfWeek(date)
export const nextOccurring = (date: Date, day: Weekday) => daysSince(date, 7 - daysToWeekStart(date, day))
export const prevOccurring = (date: Date, day: Weekday) => daysAgo(date, daysToWeekStart(date, day) || 7)
export const isOnWeekend = (date: Date) => [0, 6].includes(date.getDay())
export const isOnWeekday = (date: Date) => !isOnWeekend(date)
export const nextWeekday = (date: Date) => isOnWeekend(tomorrow(date)) ? nextOccurring(date, 1) : tomorrow(date)
export const prevWeekday = (date: Date) => isOnWeekend(yesterday(date)) ? prevOccurring(date, 5) : yesterday(date)
function week(date: Date, day: Weekday, sameTime: boolean) {
  const result = daysSince(date, (day + 6) % 7 - daysToWeekStart(date))
  return sameTime ? result : beginningOfDay(result)
}
export const nextWeek = (date: Date, day: Weekday = 1, sameTime = false) => week(weeksSince(date, 1), day, sameTime)
export const prevWeek = (date: Date, day: Weekday = 1, sameTime = false) => week(weeksAgo(date, 1), day, sameTime)
export { prevWeek as lastWeek, prevWeekday as lastWeekday }

export const allDay = (date: Date) => [beginningOfDay(date), endOfDay(date)] as const
export const allWeek = (date: Date, start?: Weekday) => [beginningOfWeek(date, start), endOfWeek(date, start)] as const
export const allMonth = (date: Date) => [beginningOfMonth(date), endOfMonth(date)] as const
export const allQuarter = (date: Date) => [beginningOfQuarter(date), endOfQuarter(date)] as const
export const allYear = (date: Date) => [beginningOfYear(date), endOfYear(date)] as const
export const secondsSinceMidnight = (date: Date) => (date.getTime() - beginningOfDay(date).getTime()) / 1000
export const secondsUntilEndOfDay = (date: Date) => Math.floor((endOfDay(date).getTime() - date.getTime()) / 1000)
export const secFraction = (date: Date) => date.getMilliseconds() / 1000
export const isBefore = (date: Date, other: Date) => date < other
export const isAfter = (date: Date, other: Date) => date > other
export const isPast = (date: Date) => date.getTime() < Date.now()
export const isFuture = (date: Date) => date.getTime() > Date.now()
export const isToday = (date: Date) => date.toDateString() === new Date().toDateString()
export const isYesterday = (date: Date) => date.toDateString() === yesterday().toDateString()
export const isTomorrow = (date: Date) => date.toDateString() === tomorrow().toDateString()
export { isYesterday as isPrevDay, isTomorrow as isNextDay }

export {
  beginningOfDay as midnight, beginningOfDay as atMidnight, middleOfDay as noon, middleOfDay as midday,
  middleOfDay as atNoon, middleOfDay as atMidday, middleOfDay as atMiddleOfDay,
  beginningOfMinute as atBeginningOfMinute, beginningOfHour as atBeginningOfHour, beginningOfDay as atBeginningOfDay,
  beginningOfWeek as atBeginningOfWeek, beginningOfMonth as atBeginningOfMonth,
  beginningOfQuarter as atBeginningOfQuarter, beginningOfYear as atBeginningOfYear,
  endOfMinute as atEndOfMinute, endOfHour as atEndOfHour, endOfDay as atEndOfDay,
  endOfWeek as atEndOfWeek, endOfMonth as atEndOfMonth, endOfQuarter as atEndOfQuarter, endOfYear as atEndOfYear,
}
