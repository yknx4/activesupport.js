export function isPlainObject(value: unknown): value is Record<string, unknown> {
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

export { blank as isBlank, present as isPresent, inCollection as isIn }

export function inquiry(value: string | readonly string[]) {
  const values = typeof value === 'string' ? [value] : value
  const is = (candidate: string) => values.includes(candidate)
  return { is, any: (...candidates: string[]) => candidates.length ? candidates.some(is) : values.length > 0 }
}
