import { Duration } from './duration.util.js'

export const milliseconds = (n: number) => new Duration({ milliseconds: n })
export const seconds = (n: number) => new Duration({ seconds: n })
export const minutes = (n: number) => new Duration({ minutes: n })
export const hours = (n: number) => new Duration({ hours: n })
export const days = (n: number) => new Duration({ days: n })
export const weeks = (n: number) => new Duration({ weeks: n })
export const fortnights = (n: number) => weeks(2 * n)
export const months = (n: number) => new Duration({ months: n })
export const years = (n: number) => new Duration({ years: n })
export {
  milliseconds as millisecond, seconds as second, minutes as minute, hours as hour,
  days as day, weeks as week, fortnights as fortnight, months as month, years as year,
}
