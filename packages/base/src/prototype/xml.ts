import { install } from '../../../shared.js'
import { fromXml, toXml } from '../xml.js'

declare global {
  interface Array<T> {
    toXml(options?: Parameters<typeof toXml>[1]): string
  }
  interface ObjectConstructor {
    toXml: typeof toXml
    fromXml: typeof fromXml
  }
}
install(Array.prototype, { toXml })
install(Object, { toXml, fromXml }, true)
