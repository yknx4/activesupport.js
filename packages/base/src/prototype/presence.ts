import { install } from '../../../shared.js'
import { blank, present, presence, presenceIn, inCollection, inquiry } from '../presence.js'

interface Presence<T> {
  isBlank(): boolean
  isPresent(): boolean
  presence(): T | undefined
  presenceIn(collection: readonly T[] | ReadonlySet<T>): T | undefined
  isIn(collection: readonly T[] | ReadonlySet<T>): boolean
}

declare global {
  interface String extends Presence<string> {
    inquiry(): ReturnType<typeof inquiry>
  }
  interface Number extends Presence<number> {}
  interface Boolean extends Presence<boolean> {}
  interface Array<T> extends Presence<T[]> {
    inquiry(this: string[]): ReturnType<typeof inquiry>
  }
  interface Map<K, V> extends Presence<Map<K, V>> {}
  interface Set<T> extends Presence<Set<T>> {}
}
const methods = { isBlank: blank, isPresent: present, presence, presenceIn, isIn: inCollection }
for (const proto of [String.prototype, Array.prototype]) install(proto, { ...methods, inquiry })
for (const proto of [Number.prototype, Boolean.prototype, Map.prototype, Set.prototype]) install(proto, methods)
