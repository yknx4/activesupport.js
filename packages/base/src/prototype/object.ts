import { install } from '../../../shared.js'
import * as helpers from '../object.js'

type ObjectHelpers = typeof helpers
declare global {
  interface ObjectConstructor extends ObjectHelpers {}
}
// Static methods also accept null and undefined. Never add keys to Object.prototype.
install(Object, helpers, true)
