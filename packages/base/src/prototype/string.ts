import { install, type Methods } from '../../../shared.js'
import * as strings from '../string.js'

declare global {
  interface String extends Methods<typeof strings> {}
}
install(String.prototype, strings)
