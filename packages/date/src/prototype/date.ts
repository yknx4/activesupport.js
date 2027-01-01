import { install, type Methods } from '../../../shared.js'
import * as helpers from '../date.js'
import * as calendar from '../calendar.js'
type Calendar = typeof calendar

declare global {
  interface Date extends Methods<typeof helpers> {}
  interface DateConstructor extends Calendar {}
}
install(Date.prototype, helpers)
for (const [name, value] of Object.entries(calendar)) {
  if (!(name in Date)) Object.defineProperty(Date, name, { value, configurable: true, writable: true })
}
