import { install, type Methods } from '../../../shared.js'
import * as helpers from '../transliteration.js'

declare global {
  interface String extends Methods<typeof helpers> {}
}
install(String.prototype, helpers)
