type Endpoint = number | Date | string
export type Range<T extends Endpoint> = readonly [start: T | null, end: T | null, excludeEnd?: boolean]

function before<T extends Endpoint>(left: T | null, right: T | null, exclusive = false) {
  return left === null || right === null || (exclusive ? left < right : left <= right)
}

export function overlap<T extends Endpoint>([a, b, open]: Range<T>, [x, y, otherOpen]: Range<T>) {
  return before(a, b, open) && before(x, y, otherOpen) && before(a, y, otherOpen) && before(x, b, open)
}
export { overlap as overlaps }

export function covers<T extends Endpoint>([a, b, open]: Range<T>, value: T | Range<T>) {
  if (typeof value === 'string' || typeof value === 'number' || value instanceof Date) {
    return before(a, value) && before(value, b, open)
  }
  const [x, y, otherOpen] = value
  return (a === null || (x !== null && a <= x)) && (b === null || (y !== null && before(y, b, open && !otherOpen)))
}

export function sole([a, b, open]: Range<number>) {
  if (a === null || b === null || !Number.isSafeInteger(a) || !Number.isSafeInteger(b) || (open ? a + 1 !== b : a !== b)) throw new RangeError('Expected one integer')
  return a
}

export function sum([a, b, open]: Range<number>, initial = 0) {
  if (a === null || b === null) throw new RangeError('Cannot sum an unbounded range')
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) throw new RangeError('Expected integer endpoints')
  const end = open ? b - 1 : b
  return end < a ? initial : initial + (end - a + 1) * (end + a) / 2
}
