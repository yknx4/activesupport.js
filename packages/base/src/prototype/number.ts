import { install, type Methods } from '../../../shared.js'
import * as numbers from '../number.js'

declare global {
  interface Number extends Methods<typeof numbers> {}
}
install(Number.prototype, numbers)
