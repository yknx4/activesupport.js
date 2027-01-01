import { expect, it } from 'vitest'
import './prototype/presence.js'
import './prototype/object.js'

it('supports null-safe object helpers without changing Object.prototype', () => {
  expect(Object.isBlank(null)).toBe(true)
  expect(Object.present(undefined)).toBe(false)
  expect(Object.presence(0)).toBe(0)
  expect(Object.deepMerge({a: 1}, {b: 2})).toEqual({a:1,b:2})
  expect(Object.hasOwn(Object.prototype, 'presence')).toBe(false)
  expect('  '.isBlank()).toBe(true)
  expect('yes'.isPresent()).toBe(true)
  expect('yes'.presenceIn(['yes','no'])).toBe('yes')
  expect((0).presence()).toBe(0)
  expect(false.presence()).toBeUndefined()
  expect(true.isIn([false])).toBe(false)
  expect([].presence()).toBeUndefined()
  expect(new Map().isBlank()).toBe(true)
  expect(new Set([1]).isPresent()).toBe(true)
})
it('checks exact names and sets of candidates', () => {
  expect('production'.inquiry().is('production')).toBe(true)
  expect('production'.inquiry().is('prod')).toBe(false)
  const roles = ['admin','editor'].inquiry()
  expect(roles.is('editor')).toBe(true)
  expect(roles.any('guest','admin')).toBe(true)
  expect(roles.any('guest')).toBe(false)
  expect(roles.any()).toBe(true)
  expect([].inquiry().any()).toBe(false)
})
