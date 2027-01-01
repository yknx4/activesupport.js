import { install, type Methods } from '../../../shared.js'
import * as formats from '../format.js'

declare global {
  interface Date extends Methods<typeof formats> {}
}
install(Date.prototype, formats)
