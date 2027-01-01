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
