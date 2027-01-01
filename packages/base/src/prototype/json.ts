import { install, type Methods } from '../../../shared.js'
import * as helpers from '../json.js'

type JsonHelpers = typeof helpers
declare global {
  interface Array<T> extends Methods<JsonHelpers> {}
  interface ObjectConstructor extends JsonHelpers {}
}
install(Array.prototype, helpers)
install(Object, helpers, true)
