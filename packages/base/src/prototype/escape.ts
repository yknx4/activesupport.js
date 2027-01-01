import { install, type Methods } from '../../../shared.js'
import * as escapes from '../escape.js'

declare global {
  interface String extends Methods<typeof escapes> {}
}
install(String.prototype, escapes)
