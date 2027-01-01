import { isPlainObject } from './object.js'
export { compactBlank, compactBlankInPlace, toParam, toQuery } from './object.js'

export function wrap<T>(value: T | T[] | null | undefined): T[] {
  if (value === null || value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

export const from = <T>(items: readonly T[], position: number) =>
  position < -items.length ? [] : items.slice(position)
export const to = <T>(items: readonly T[], position: number) =>
  items.slice(0, Math.max(0, (position < 0 ? items.length + position : position) + 1))
export const second = <T>(items: readonly T[]) => items[1]
export const third = <T>(items: readonly T[]) => items[2]
export const fourth = <T>(items: readonly T[]) => items[3]
export const fifth = <T>(items: readonly T[]) => items[4]
export const fortyTwo = <T>(items: readonly T[]) => items[41]
export const secondToLast = <T>(items: readonly T[]) => items.at(-2)
export const thirdToLast = <T>(items: readonly T[]) => items.at(-3)
export const exclude = <T>(items: readonly T[], value: T) => !items.includes(value)
export function including<T>(items: readonly T[], ...others: (T | readonly T[])[]) {
  return items.concat(...others)
}
export function excluding<T>(items: readonly T[], ...others: (T | readonly T[])[]) {
  const unwanted = new Set(others.flat())
  return items.filter(item => !unwanted.has(item))
}
export { excluding as without }

function checkSize(n: number) {
  if (!Number.isSafeInteger(n) || n <= 0) throw new RangeError('Expected a positive group size')
}
export function inGroupsOf<T>(items: readonly T[], size: number, fill: T | null | false = null) {
  checkSize(size)
  const groups: (T | null)[][] = []
  for (let i = 0; i < items.length; i += size) {
    const group: (T | null)[] = items.slice(i, i + size)
    if (fill !== false) while (group.length < size) group.push(fill)
    groups.push(group)
  }
  return groups
}
export function inGroups<T>(items: readonly T[], count: number, fill: T | null | false = null) {
  checkSize(count)
  const size = Math.floor(items.length / count)
  const extra = items.length % count
  let index = 0
  return Array.from({ length: count }, (_, i) => {
    const width = size + Number(i < extra)
    const group: (T | null)[] = items.slice(index, index + width)
    index += width
    if (fill !== false && extra && i >= extra) group.push(fill)
    return group
  })
}
function isCallback<T, V>(candidate: T | V | null | ((item: T) => V)): candidate is (item: T) => V {
  return typeof candidate === 'function'
}
export function split<T>(items: readonly T[], separator: T | ((item: T) => boolean) | null = null) {
  const groups: T[][] = []
  let group: T[] = []
  for (const item of items) {
    if (isCallback<T, boolean>(separator) ? separator(item) : item === separator) {
      groups.push(group)
      group = []
    } else group.push(item)
  }
  return [...groups, group]
}
export function extract<T>(items: T[], predicate: (item: T) => boolean) {
  const found: T[] = []
  const kept: T[] = []
  for (const item of items) (predicate(item) ? found : kept).push(item)
  items.length = 0
  for (const item of kept) items.push(item)
  return found
}
export function extractOptions(items: unknown[]) {
  const last = items.at(-1)
  if (!isPlainObject(last)) return {}
  items.pop()
  return last
}

export interface Connectors {
  wordsConnector?: string
  twoWordsConnector?: string
  lastWordConnector?: string
}
export function toSentence(items: readonly unknown[], {
  wordsConnector = ', ', twoWordsConnector = ' and ', lastWordConnector = ', and ',
}: Connectors = {}) {
  if (items.length <= 2) return items.join(twoWordsConnector)
  return items.slice(0, -1).join(wordsConnector) + lastWordConnector + items.slice(-1).join('')
}
export function toFs(items: readonly { id: string | number }[], format?: 'db') {
  if (format === 'db') return items.length ? items.map(item => item.id).join(',') : 'null'
  return JSON.stringify(items)
}
export { toFs as toFormattedS }

export function many<T>(items: readonly T[], predicate?: (item: T) => boolean) {
  if (!predicate) return items.length > 1
  let count = 0
  return items.some(item => predicate(item) && ++count > 1)
}
export function sole<T>(items: readonly T[]): T {
  if (items.length > 1) throw new RangeError('multiple items found')
  const first = items.values().next()
  if (first.done) throw new RangeError('no item found')
  return first.value
}

export function indexBy<T>(items: readonly T[], key: (item: T) => PropertyKey) {
  return Object.fromEntries(items.map(item => [key(item), item]))
}
export function indexWith<T extends PropertyKey, V>(keys: readonly T[], value: V | ((key: T) => V)) {
  return Object.fromEntries<V>(keys.map(k => [k, isCallback<T, V>(value) ? value(k) : value]))
}
export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][]
export function pluck<T, K extends keyof T>(items: readonly T[], key: K, ...more: K[]): T[K][][]
export function pluck<T, K extends keyof T>(items: readonly T[], key: K, ...more: K[]) {
  return more.length ? items.map(item => [key, ...more].map(k => item[k])) : items.map(item => item[key])
}
export function pick<T, K extends keyof T>(items: readonly T[], key: K): T[K] | undefined
export function pick<T, K extends keyof T>(items: readonly T[], key: K, ...more: K[]): T[K][] | undefined
export function pick<T, K extends keyof T>(items: readonly T[], key: K, ...more: K[]) {
  return pluck(items.slice(0, 1), key, ...more)[0]
}
export function minimum<T, K extends keyof T>(items: readonly T[], key: K) {
  return items.reduce<T[K] | undefined>((min, item) => min === undefined || min === null || item[key] < min ? item[key] : min, undefined)
}
export function maximum<T, K extends keyof T>(items: readonly T[], key: K) {
  return items.reduce<T[K] | undefined>((max, item) => max === undefined || max === null || item[key] > max ? item[key] : max, undefined)
}
export function inOrderOf<T, K extends keyof T>(items: readonly T[], key: K, series: readonly T[K][], { filter = true } = {}) {
  const groups = new Map<T[K], T[]>()
  for (const item of items) {
    const group = groups.get(item[key])
    if (group) group.push(item)
    else groups.set(item[key], [item])
  }
  if (filter) return series.flatMap(v => groups.get(v) ?? [])
  const requested = new Set(series)
  return [...requested].flatMap(v => groups.get(v) ?? []).concat(items.filter(item => !requested.has(item[key])))
}
