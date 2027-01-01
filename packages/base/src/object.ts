type Dictionary = Record<string, unknown>

export function isPlainObject(value: unknown): value is Dictionary {
  if (typeof value !== 'object' || value === null) return false
  const proto: unknown = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

export function blank(value: unknown): boolean {
  if (value === null || value === undefined || value === false) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (value instanceof Map || value instanceof Set) return value.size === 0
  return isPlainObject(value) && Reflect.ownKeys(value).length === 0
}
export const present = (value: unknown) => !blank(value)
export const presence = <T>(value: T) => present(value) ? value : undefined
export function inCollection<T>(value: T, collection: readonly T[] | ReadonlySet<T>) {
  return 'has' in collection ? collection.has(value) : collection.includes(value)
}
export const presenceIn = <T>(value: T, collection: readonly T[] | ReadonlySet<T>) =>
  inCollection(value, collection) ? value : undefined

export function deepDup<T>(value: T): T { return structuredClone(value) }

export function slice<T extends object, K extends keyof T>(obj: T, ...keys: K[]) {
  const result: Partial<Pick<T, K>> = {}
  for (const key of keys) {
    if (Object.hasOwn(obj, key)) {
      Object.defineProperty(result, key, { value: obj[key], enumerable: true, writable: true, configurable: true })
    }
  }
  return result
}
export function except<T extends object, K extends keyof T>(obj: T, ...keys: K[]) {
  const copy = { ...obj }
  for (const key of keys) delete copy[key]
  return copy as Omit<T, K>
}
export function assertValidKeys(obj: object, ...keys: string[]): void {
  for (const key of Object.keys(obj)) {
    if (!keys.includes(key)) throw new TypeError('Unknown key: ' + key)
  }
}
export const reverseMerge = <T extends object, U extends object>(obj: T, defaults: U) => ({ ...defaults, ...obj })
export { reverseMerge as withDefaults }

export function deepMerge(left: Dictionary, right: Dictionary,
  conflict?: (key: string, oldValue: unknown, newValue: unknown) => unknown): Dictionary {
  const merged = Object.entries(right).map<[string, unknown]>(([key, value]) => {
    if (!Object.hasOwn(left, key)) return [key, value]
    const old = left[key]
    if (isPlainObject(old) && isPlainObject(value)) return [key, deepMerge(old, value, conflict)]
    return [key, conflict ? conflict(key, old, value) : value]
  })
  return { ...left, ...Object.fromEntries<unknown>(merged) }
}

export function compactBlank<T>(values: readonly T[]): T[]
export function compactBlank<T extends Dictionary>(values: T): Partial<T>
export function compactBlank(values: readonly unknown[] | Dictionary): unknown {
  if (Array.isArray(values)) return (values as readonly unknown[]).filter(present)
  return Object.fromEntries(Object.entries(values).filter(([, value]) => present(value)))
}

export function transformKeys(obj: Dictionary, fn: (key: string) => PropertyKey) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [fn(k), v]))
}
export function transformValues<T, U>(obj: Record<string, T>, fn: (value: T) => U) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v)]))
}
function walk(value: unknown, keyFn: (key: string) => PropertyKey, valueFn: (leaf: unknown) => unknown): unknown {
  const visit = (item: unknown) => walk(item, keyFn, valueFn)
  if (Array.isArray(value)) return value.map(visit)
  if (isPlainObject(value)) return transformKeys(transformValues(value, visit), keyFn)
  return valueFn(value)
}
export const deepTransformKeys = (value: unknown, fn: (key: string) => PropertyKey) => walk(value, fn, x => x)
export const deepTransformValues = (value: unknown, fn: (item: unknown) => unknown) => walk(value, x => x, fn)
export const symbolizeKeys = (obj: Dictionary) => transformKeys(obj, Symbol.for)
export const deepSymbolizeKeys = (value: unknown) => deepTransformKeys(value, Symbol.for)
export function stringifyKeys(obj: object) {
  return Object.fromEntries<unknown>(Reflect.ownKeys(obj).map(k => [
    typeof k === 'symbol' ? String(k.description) : k, Reflect.get(obj, k) as unknown,
  ]))
}
export function deepStringifyKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(deepStringifyKeys)
  return isPlainObject(value) ? transformValues(stringifyKeys(value), deepStringifyKeys) : value
}

function escapePart(value: string) {
  return encodeURIComponent(value).replace(/%20/g, '+').replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())
}
export function toQuery(value: unknown, key = ''): string {
  if (Array.isArray(value)) {
    const prefix = key + '[]'
    return value.length ? value.map((v: unknown) => toQuery(v, prefix)).join('&') : escapePart(prefix)
  }
  if (isPlainObject(value)) {
    const pairs = Object.entries(value)
      .filter(([, v]) => !(isPlainObject(v) || Array.isArray(v)) || present(v))
      .map(([k, v]) => toQuery(v, key ? key + '[' + k + ']' : k))
    if (!key.includes('[]')) pairs.sort()
    return pairs.join('&')
  }
  return value === null || value === undefined ? escapePart(key) : escapePart(key) + '=' + escapePart(toParam(value))
}
export function toParam(value: unknown): string {
  if (Array.isArray(value)) return value.map(toParam).join('/')
  if (isPlainObject(value)) return toQuery(value)
  if (value === null || value === undefined) return ''
  // oxlint-disable-next-line typescript/no-base-to-string -- to_param delegates to the value’s string conversion.
  return String(value)
}
