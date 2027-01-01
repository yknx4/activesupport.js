import { expect, it } from 'vitest'
import * as o from './object.js'

it('recognizes blank values without treating zero or custom instances as blank', () => {
  for (const value of [null, undefined, false, '   \n', '', [], {}, Object.create(null) as unknown, new Map(), new Set()]) {
    expect(o.blank(value)).toBe(true)
    expect(o.presence(value)).toBeUndefined()
  }
  for (const value of [0, true, '  a ', [false], { a: null }, new Date(0), new Set([1]), new Map([[0,0]]), { [Symbol()]: 1 }]) {
    expect(o.blank(value)).toBe(false)
    expect(o.presence(value)).toBe(value)
  }
  expect(o.compactBlank({ a: 0, b: '', c: false })).toEqual({ a: 0 })
  expect(o.compactBlank(['', '0', false])).toEqual(['0'])
  expect(o.presenceIn(0, [0, 1])).toBe(0)
  expect(o.presenceIn(2, new Set([1]))).toBeUndefined()
  expect(o.presenceIn(1, new Set([1]))).toBe(1)
})
it('copies and merges only own keys including special names', () => {
  const a = { a: 1, b: { c: [1], keep: 0 } }
  const copy = o.deepDup(a)
  copy.b.c.push(0)
  expect(a.b.c).toEqual([1])
  expect(o.slice(a, 'b')).toEqual({ b: a.b })
  expect(o.slice<Record<string, unknown>, string>({}, 'toString')).toEqual({})
  expect(o.except(a, 'b')).toEqual({ a: 1 })
  expect(o.withDefaults(a, { a: 2, z: true })).toEqual({ ...a, z: true })
  expect(o.deepMerge(a, { b: { c: [2] }, x: 3 })).toEqual({ a: 1, b: { c: [2], keep: 0 }, x: 3 })
  expect(o.deepMerge(a, { b: { c: 2 }, x: 3 }, (...args) => args)).toEqual({ a: 1, b: { c: ['c', [1], 2], keep: 0 }, x: 3 })
  expect(o.deepMerge({ x: {} }, { x: false })).toEqual({ x: false })
  const special = o.deepMerge({}, { ['__proto__']: { admin: true }, constructor: 'name' })
  expect(Object.getPrototypeOf(special)).toBe(Object.prototype)
  expect(Object.hasOwn(special, '__proto__')).toBe(true)
  expect(a).toEqual({ a: 1, b: { c: [1], keep: 0 } })
  o.assertValidKeys(a, 'b', 'a')
  expect(() => o.assertValidKeys(a, 'a')).toThrow('Unknown key: b')
})
it('recurses into collections, preserving leaf types', () => {
  const obj = { a: [{ b: 2 }], c: 3 }
  expect(o.deepTransformKeys(obj, k => k.toUpperCase())).toEqual({ A: [{ B: 2 }], C: 3 })
  expect(o.deepTransformValues(obj, String)).toEqual({ a: [{ b: '2' }], c: '3' })
  expect(o.symbolizeKeys(obj)).toEqual({ [Symbol.for('a')]: obj.a, [Symbol.for('c')]: 3 })
  expect(o.deepSymbolizeKeys(obj)).toEqual({ [Symbol.for('a')]: [{ [Symbol.for('b')]: 2 }], [Symbol.for('c')]: 3 })
  expect(o.deepStringifyKeys({ ...o.symbolizeKeys(obj), d: o.symbolizeKeys({ e: 1 }) })).toEqual({ ...obj, d: { e: 1 } })
})
it('encodes Rails query strings, keeps array order and distinguishes nil from empty strings', () => {
  expect(o.toParam([1,'a',null])).toBe('1/a/')
  expect(o.toParam({ z: true, a: null, b: '', c: [], d: {}, f: false })).toBe('a&b=&f=false&z=true')
  expect(o.toQuery({ xs: [2, 1] }, 'p')).toBe('p%5Bxs%5D%5B%5D=2&p%5Bxs%5D%5B%5D=1')
  expect(o.toQuery([{ z: 1, a: 2 }], 't')).toBe('t%5B%5D%5Bz%5D=1&t%5B%5D%5Ba%5D=2')
  expect(o.toQuery([], 'a')).toBe('a%5B%5D')
  expect(o.toQuery(undefined, 'a b')).toBe('a+b')
  expect(o.toQuery("a !'()*~+", 'x y')).toBe('x+y=a+%21%27%28%29%2A~%2B')
})

it('extracts and merges own keys in place with Rails return values', () => {
  const obj = { a: 1, b: 2, c: 3 }
  expect(o.extractKeys(obj, 'c','missing')).toEqual({ c: 3 })
  expect(obj).toEqual({ a: 1, b: 2 })
  expect(o.sliceInPlace(obj, 'b')).toEqual({ a: 1 })
  expect(obj).toEqual({ b: 2 })
  expect(o.exceptInPlace(obj, 'b')).toBe(obj)
  expect(obj).toEqual({})
  expect(o.reverseUpdate(obj, { a: 1 })).toBe(obj)
  expect(o.withDefaultsInPlace(obj, { a: 2, b: { x: 0 } })).toEqual({ a: 1, b: { x: 0 } })
  expect(o.deepMergeInPlace(obj, { a: 4, b: { y: 1 } }, () => 9)).toBe(obj)
  expect(obj).toEqual({ a: 9, b: { x: 0, y: 1 } })
})
it('reads, writes and deletes registered symbols as names in nested records', () => {
  const x = Symbol.for('x'), privateKey = Symbol('x')
  const obj = o.withIndifferentAccess({ [x]: [{ x: 1 }], [privateKey]: 42 })
  expect(obj['x']).toEqual([{ x: 1 }])
  expect(obj[privateKey]).toBe(42)
  expect(x in obj).toBe(true)
  expect(obj[x]).toBe(obj['x'])
  const nested = obj[x]
  if (!Array.isArray(nested)) throw new Error('expected an array')
  const child: unknown = nested[0]
  expect(child && typeof child === 'object' && Reflect.get(child, x)).toBe(1)
  obj[x] = 2
  expect(obj['x']).toBe(2)
  expect(Object.keys(obj)).toEqual(['x'])
  obj['__proto__'] = 'safe'
  expect(Object.getPrototypeOf(obj)).toBe(Object.prototype)
  delete obj[x]
  expect('x' in obj).toBe(false)
})
it('restores own properties after normal return or failure and merges option defaults deeply', () => {
  const obj = { timeout: 2 }
  expect(o.withAttributes(obj, { timeout: 0 }, target => target.timeout)).toBe(0)
  expect(obj.timeout).toBe(2)
  expect(() => o.with(obj, { timeout: 3 }, () => { throw new Error('stop') })).toThrow('stop')
  expect(obj.timeout).toBe(2)
  const missing: { timeout?: number } = {}
  expect(() => o.with(missing, { timeout: 0 }, Boolean)).toThrow('Expected an own data property')
  const key = { get value() { return 1 } }
  expect(() => o.with(key, { value: 2 }, Boolean)).toThrow(TypeError)
  const merged = o.withOptions({ nested: { x: 1 } }, options => options)
  expect(merged()).toEqual({ nested: { x: 1 } })
  expect(merged({ nested: { y: 2 } })).toEqual({ nested: { x: 1, y: 2 } })
})

it('compacts or transforms the original container without retaining obsolete keys', () => {
  const items = [null,0,1,'',false]
  expect(o.compactBlankInPlace(items)).toBe(items)
  expect(items).toEqual([0,1])
  const data = { x: [{ y: 1 }], z: '' }
  expect(o.compactBlankInPlace(data)).toBe(data)
  expect(data).toEqual({ x: [{ y: 1 }] })
  expect(o.toOptionsInPlace(data)).toBe(data)
  expect(data).toEqual({ [Symbol.for('x')]: [{ y: 1 }] })
  expect(o.stringifyKeysInPlace(data)).toEqual({ x: [{ y: 1 }] })
  expect(o.deepSymbolizeKeysInPlace(data)).toEqual({ [Symbol.for('x')]: [{ [Symbol.for('y')]: 1 }] })
  expect(o.deepStringifyKeysInPlace(data)).toEqual({ x: [{ y: 1 }] })
  expect(o.deepTransformKeysInPlace(data, k => k.toUpperCase())).toBe(data)
  expect(data).toEqual({ X: [{ Y: 1 }] })
  expect(o.deepTransformValuesInPlace(data, String)).toBe(data)
  expect(data).toEqual({ X: [{ Y: '1' }] })
})

it('rejects immutable records before deleting any keys', () => {
  const record = Object.defineProperty({ a: 1 }, 'b', { value: 2, enumerable: true })
  expect(() => o.symbolizeKeysInPlace(record)).toThrow('Expected a mutable record')
  expect(record).toEqual({ a: 1, b: 2 })
  expect(() => o.stringifyKeysInPlace(Object.preventExtensions({}))).toThrow(TypeError)
})
