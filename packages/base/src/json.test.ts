import { expect, it } from 'vitest'
import { asJson, toJson } from './json.js'

it('filters nested records, respects only before except and escapes HTML-sensitive JSON', () => {
  const value = [{ a:{ a:0, b:1 }, b:true, c: 'keep' }]
  expect(asJson(value,{only:['a'], except:['a']})).toEqual([{ a:{ a:0 } }])
  expect(asJson(value,{except:['b']})).toEqual([{ a:{ a:0 }, c:'keep' }])
  expect(toJson({a:'<>',b:2},{only:['a']})).toBe('{"a":"\\u003c\\u003e"}')
  expect(toJson(undefined)).toBeUndefined()
  expect(asJson([Infinity,NaN,2,Symbol.for('a'),new Date(0)])).toEqual([null,null,2,'a','1970-01-01T00:00:00.000Z'])
})

it('offers opt-in static and array JSON conversions', async () => {
  await import('./prototype/json.js')
  expect(Object.toJson(1)).toBe('1')
  expect([2].toJson()).toBe('[2]')
})
