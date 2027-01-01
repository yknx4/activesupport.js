import { isPlainObject, present } from './presence.js'
export * from './presence.js'

type Dictionary = Record<string, unknown>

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

export { symbolizeKeys as toOptions, isPlainObject as extractableOptions }

export function extractKeys(obj: Dictionary, ...keys: string[]) {
  const taken = slice(obj, ...keys)
  for (const key of keys) delete obj[key]
  return taken
}

export function sliceInPlace(obj: Dictionary, ...keys: string[]) {
  const keep = new Set(keys)
  return extractKeys(obj, ...Object.keys(obj).filter(k => !keep.has(k)))
}

export function exceptInPlace(obj: Dictionary, ...keys: string[]) {
  for (const key of keys) delete obj[key]
  return obj
}

export function deepMergeInPlace(left: Dictionary, right: Dictionary, conflict?: Parameters<typeof deepMerge>[2]) {
  return Object.defineProperties(left, Object.getOwnPropertyDescriptors(deepMerge(left, right, conflict)))
}

export function reverseMergeInPlace(obj: Dictionary, defaults: Dictionary) {
  return Object.defineProperties(obj, Object.getOwnPropertyDescriptors(reverseMerge(obj, defaults)))
}
export { reverseMergeInPlace as reverseUpdate, reverseMergeInPlace as withDefaultsInPlace }

// Only normalize registered symbols. Local symbols may carry unrelated private metadata.
export function withIndifferentAccess(value: Dictionary): Record<PropertyKey, unknown>
export function withIndifferentAccess(value: unknown): unknown
export function withIndifferentAccess(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withIndifferentAccess)
  if (!isPlainObject(value)) return value
  const entries = Reflect.ownKeys(value).map<[PropertyKey, unknown]>(key => [
    normalizeKey(key),
    withIndifferentAccess(Reflect.get(value, key)),
  ])
  return new Proxy(Object.fromEntries<unknown>(entries), {
    get: (target, key) => Reflect.get(target, normalizeKey(key)) as unknown,
    has: (target, key) => Reflect.has(target, normalizeKey(key)),
    set(target, key, item: unknown) {
      return Reflect.defineProperty(target, normalizeKey(key), {
        value: withIndifferentAccess(item), enumerable: true, configurable: true, writable: true,
      })
    },
    deleteProperty: (target, key) => Reflect.deleteProperty(target, normalizeKey(key)),
  })
}
function normalizeKey(key: string | symbol) {
  return typeof key === 'symbol' ? Symbol.keyFor(key) ?? key : key
}
export { withIndifferentAccess as nestedUnderIndifferentAccess }

export function withAttributes<T extends object, R>(obj: T, fields: Partial<T>, callback: (value: T) => R): R {
  const saved = new Map<PropertyKey, PropertyDescriptor>()
  try {
    for (const key of Reflect.ownKeys(fields)) {
      const descriptor = Object.getOwnPropertyDescriptor(obj, key)
      if (!descriptor || !('value' in descriptor)) throw new TypeError('Expected an own data property')
      saved.set(key, descriptor)
      Object.defineProperty(obj, key, { value: Reflect.get(fields, key) as unknown })
    }
    return callback(obj)
  } finally {
    for (const [key, descriptor] of saved) Object.defineProperty(obj, key, descriptor)
  }
}
export { withAttributes as with }

export function withOptions<R>(defaults: Dictionary, fn: (options: Dictionary) => R) {
  return (options: Dictionary = {}) => fn(deepMerge(defaults, options))
}

export function compactBlankInPlace<T extends unknown[] | Dictionary>(obj: T): T {
  if (Array.isArray(obj)) {
    let i = 0
    for (const value of obj) {
      if (present(value)) obj[i++] = value
    }
    obj.length = i
  } else {
    for (const [k, v] of Object.entries(obj)) if (!present(v)) delete obj[k]
  }
  return obj
}

function replaceKeys(obj: Dictionary, transformed: object) {
  const keys = Reflect.ownKeys(obj)
  if (!Object.isExtensible(obj) || keys.some(key => !Object.getOwnPropertyDescriptor(obj, key)?.configurable)) {
    throw new TypeError('Expected a mutable record')
  }
  for (const key of keys) Reflect.deleteProperty(obj, key)
  return Object.defineProperties(obj, Object.getOwnPropertyDescriptors(transformed))
}
export const stringifyKeysInPlace = (obj: Dictionary) => replaceKeys(obj, stringifyKeys(obj))
export const symbolizeKeysInPlace = (obj: Dictionary) => replaceKeys(obj, symbolizeKeys(obj))
export { symbolizeKeysInPlace as toOptionsInPlace }

export function deepTransformKeysInPlace(obj: Dictionary, fn: (key: string) => PropertyKey) {
  return replaceKeys(obj, transformKeys(transformValues(obj, item => deepTransformKeys(item, fn)), fn))
}
export function deepTransformValuesInPlace(obj: Dictionary, fn: (item: unknown) => unknown) {
  return replaceKeys(obj, transformValues(obj, item => deepTransformValues(item, fn)))
}
export const deepSymbolizeKeysInPlace = (obj: Dictionary) => deepTransformKeysInPlace(obj, Symbol.for)
export const deepStringifyKeysInPlace = (obj: Dictionary) => replaceKeys(obj, transformValues(stringifyKeys(obj), deepStringifyKeys))
