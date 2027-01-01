import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { toJson } from '@activesupport.js/base/json'
import { covers } from '@activesupport.js/base/range'
import { squish } from '@activesupport.js/base/string'
import { pluck } from '@activesupport.js/base/array'
import { classify } from '@activesupport.js/case/inflection'
import { days } from '@activesupport.js/date/number'
import { advance } from '@activesupport.js/date/date'

const require = createRequire(import.meta.url)
const ids: number[] = pluck([{ id: 2 }], 'id')
assert.equal(toJson({ id: 2, other: 1 }, { only: ['id'] }), '{"id":2}')
assert(covers([1, 3], 2))
assert.deepEqual(ids, [2])
assert.equal(squish('  hello   world '), 'hello world')
assert.equal(classify('people'), 'Person')
assert.deepEqual(advance(new Date(2024, 1, 28), days(1)), new Date(2024, 1, 29))
await Promise.all(['base', 'case', 'date'].map(async pkg => {
  const path = '@activesupport.js/' + pkg + '/pure'
  const cjs: unknown = require(path)
  const esm: unknown = await import(path)
  assert(cjs && typeof cjs === 'object')
  assert(esm && typeof esm === 'object')
  assert.deepEqual(Object.keys(cjs).toSorted(), Object.keys(esm).toSorted())
}))
assert.equal('squish' in String.prototype, false)
assert.equal('classify' in String.prototype, false)
assert.equal('pluck' in Array.prototype, false)
assert.equal('days' in Number.prototype, false)
assert.equal('advance' in Date.prototype, false)

await import('@activesupport.js/base/prototype/string')
assert.equal(' a '.squish(), 'a')
assert.equal('pluck' in Array.prototype, false)
await import('@activesupport.js/base')
await import('@activesupport.js/case')
await import('@activesupport.js/date')
assert.deepEqual([{id: 3}].pluck('id'), [3])
assert.equal('people'.classify(), 'Person')
assert.deepEqual(new Date(2024, 1, 28).advance((1).day()), new Date(2024, 1, 29))
