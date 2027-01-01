import { Temporal } from 'temporal-polyfill'

export function toTime(text: string, zone = Temporal.Now.timeZoneId()) {
  if (/[T ]\d{2}:\d{2}.*(?:z|[+-]\d{2}:?\d{2})$/i.test(text)) {
    return Temporal.Instant.from(text).toZonedDateTimeISO(zone)
  }
  return Temporal.PlainDateTime.from(text).toZonedDateTime(zone)
}
export function toDate(text: string, zone?: string) {
  return new Date(toTime(text, zone).epochMilliseconds)
}
export { toTime as toDateTime, toTime as inTimeZone }
