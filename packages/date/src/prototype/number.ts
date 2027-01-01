import { install, type Methods } from '../../../shared.js'
import * as helpers from '../number.js'

declare global {
  interface Number extends Methods<typeof helpers> {}
}
install(Number.prototype, helpers)
