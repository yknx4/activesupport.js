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
  fromNow(date?: Date) { return this.since(date) }
  after(date?: Date) { return this.since(date) }
  ago(date = new Date()) { return shift(date, this.parts, -1) }
  until(date?: Date) { return this.ago(date) }
  before(date?: Date) { return this.ago(date) }

  // As in Rails, scalar conversions use mean Gregorian years. Calendar shifts above do not.
  get value() {
    const { years = 0, months = 0, weeks = 0, days = 0, hours = 0, minutes = 0, seconds = 0, milliseconds = 0 } = this.parts
    return years * 31556952 + months * 2629746 + weeks * 604800 + days * 86400
      + hours * 3600 + minutes * 60 + seconds + milliseconds / 1000
  }
  inSeconds() { return Math.trunc(this.value) }
  inMinutes() { return this.value / 60 }
  inHours() { return this.value / 3600 }
  inDays() { return this.value / 86400 }
  inWeeks() { return this.value / 604800 }
  inMonths() { return this.value / 2629746 }
  inYears() { return this.value / 31556952 }

  static parse(text: string) {
    const { years, months, weeks, days, hours, minutes, seconds, milliseconds } = Temporal.Duration.from(text)
    return new Duration({ years, months, weeks, days, hours, minutes, seconds, milliseconds })
  }
  iso8601() {
    const { seconds = 0, milliseconds = 0 } = this.parts
    return Temporal.Duration.from({ ...this.parts, seconds: Math.trunc(seconds),
      milliseconds: milliseconds + Math.round(seconds % 1 * 1000) }).toString()
  }
}
