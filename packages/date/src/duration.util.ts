import { Temporal } from 'temporal-polyfill'

export interface Units {
  years?: number
  months?: number
  weeks?: number
  days?: number
  hours?: number
  minutes?: number
  seconds?: number
  milliseconds?: number
}

export function toDateTime(date: Date, zone = Temporal.Now.timeZoneId()) {
  return Temporal.Instant.fromEpochMilliseconds(date.getTime()).toZonedDateTimeISO(zone)
}

// Apply calendar units in Rails order. Fractions of a day represent elapsed hours.
export function shift(date: Date, parts: Units, direction: 1 | -1): Date {
  const { years = 0, months = 0, weeks = 0, days = 0, hours = 0, minutes = 0, seconds = 0, milliseconds = 0 } = parts
  const dateDays = weeks * 7 + days
  const clockHours = (dateDays % 1) * 24 + hours
  const elapsed = ((clockHours * 60 + minutes) * 60 + seconds) * 1000 + milliseconds
  const target = toDateTime(date)
    .add({ years: years * direction })
    .add({ months: months * direction })
    .add({ days: Math.trunc(dateDays) * direction })
  return new Date(target.epochMilliseconds + elapsed * direction)
}

export class Duration {
  constructor(readonly parts: Units) {}
  since(date = new Date()) { return shift(date, this.parts, 1) }
  fromNow() { return this.since() }
  ago(date = new Date()) { return shift(date, this.parts, -1) }
  until(date = new Date()) { return this.ago(date) }
}
