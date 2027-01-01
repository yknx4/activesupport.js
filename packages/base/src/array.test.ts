import { expect, it } from 'vitest'
import './prototype/array.js'
import { inOrderOf, pluck } from './array.js'

it('wraps, slices and locates elements from either end', () => {
  const a = [1,2,3,4,5]
  expect(Array.wrap(a)).toBe(a)
  expect(Array.wrap(null)).toEqual([])
  expect(Array.wrap(undefined)).toEqual([])
  expect(Array.wrap(false)).toEqual([false])
  expect(a.from(-2)).toEqual([4,5])
  expect(a.from(-5)).toEqual(a)
  expect(a.from(-6)).toEqual([])
  expect(a.to(-1)).toEqual(a)
  expect(a.to(-7)).toEqual([])
  expect(a.to(0)).toEqual([1])
  expect([a.second(), a.third(), a.fourth(), a.fifth(), a.secondToLast(), a.thirdToLast()]).toEqual([2,3,4,5,4,3])
  expect(a.fortyTwo()).toBeUndefined()
  expect(Array.from({length: 42}, (_, i) => i).fortyTwo()).toBe(41)
  expect(a.excluding([1,5], 2)).toEqual([3,4])
  expect(a.without(3)).toEqual([1,2,4,5])
  expect(a.exclude(2)).toBe(false)
  expect(a.including(6,[7,8])).toEqual([1,2,3,4,5,6,7,8])
  expect(a).toEqual([1,2,3,4,5])
})
it('groups by size or count with optional padding', () => {
  const a = [1,2,3,4,5]
  expect(a.inGroupsOf(3)).toEqual([[1,2,3],[4,5,null]])
  expect(a.inGroupsOf(2, false)).toEqual([[1,2],[3,4],[5]])
  expect([1,2].inGroupsOf(2)).toEqual([[1,2]])
  expect([1].inGroupsOf(3,0)).toEqual([[1,0,0]])
  expect([].inGroupsOf(3)).toEqual([])
  expect(a.inGroups(3)).toEqual([[1,2],[3,4],[5,null]])
  expect(a.inGroups(2,false)).toEqual([[1,2,3],[4,5]])
  expect([1].inGroups(3,0)).toEqual([[1],[0],[0]])
  expect([1,2].inGroups(2)).toEqual([[1],[2]])
  expect([].inGroups(2)).toEqual([[],[]])
  for (const n of [0, -1, 1.5]) {
    expect(() => a.inGroups(n)).toThrow('Expected a positive group size')
    expect(() => a.inGroupsOf(n)).toThrow(RangeError)
  }
})
it('splits without losing empty groups and extracts in place', () => {
  expect([null,1,null].split()).toEqual([[],[1],[]])
  expect([1,2,3].split(2)).toEqual([[1],[3]])
  expect([1,2,3].split(i => i > 1)).toEqual([[1],[],[]])
  const a = [1,2,3,4,5]
  expect(a.extract(i => i%2 === 0)).toEqual([2,4])
  expect(a.extractOptions()).toEqual({})
  expect(a).toEqual([1,3,5])
  expect(() => a.extract(i => {
    if (i === 5) throw new Error('predicate')
    return i === 1
  })).toThrow('predicate')
  expect(a).toEqual([1,3,5])
  const b = [1,{ foo: 'bar' }]
  expect(b.extractOptions()).toEqual({ foo: 'bar' })
  expect(b).toEqual([1])
  expect([0,'',false,null].compactBlank()).toEqual([0])
})
it('formats sentences, database identifiers, params and queries', () => {
  expect([].toSentence()).toBe('')
  expect([1].toSentence()).toBe('1')
  expect([1,2].toSentence()).toBe('1 and 2')
  expect([1,2].toSentence({ twoWordsConnector: '&' })).toBe('1&2')
  expect([1,2,3].toSentence()).toBe('1, 2, and 3')
  expect([1,2,3].toSentence({ wordsConnector: ';', lastWordConnector: '/' })).toBe('1;2/3')
  expect([{id: 2},{id: 5}].toFs('db')).toBe('2,5')
  expect([].toFormattedS('db')).toBe('null')
  expect([{id: 2}].toFs()).toBe('[{"id":2}]')
  expect([1,2].toParam()).toBe('1/2')
  expect([1].toQuery('k')).toBe('k%5B%5D=1')
})
it('checks cardinality without evaluating unnecessary predicates', () => {
  expect([1,2].many()).toBe(true)
  expect([1].many()).toBe(false)
  const seen: number[] = []
  expect([0,1,2,3].many(n => { seen.push(n); return n > 0 })).toBe(true)
  expect(seen).toEqual([0,1,2])
  expect([0,1].many(n => n > 0)).toBe(false)
  expect([5].sole()).toBe(5)
  expect(() => [].sole()).toThrow('no item found')
  expect(() => [0,1].sole()).toThrow('multiple items found')
})
it('projects, indexes, and orders records by key', () => {
  const a = { id: 2, name: 'A' }, b = { id: 1, name: 'B' }, c = { id: 2, name: 'C' }
  const rows = [a,b,c]
  expect(rows.indexBy(r => r.id)).toEqual({ 1: b, 2: c })
  expect(['a','b'].indexWith(k => k.toUpperCase())).toEqual({ a: 'A', b: 'B' })
  expect(['a'].indexWith(0)).toEqual({ a: 0 })
  expect(pluck(rows, 'id')).toEqual([2,1,2])
  expect(rows.pluck('id','name')).toEqual([[2,'A'],[1,'B'],[2,'C']])
  expect(rows.pick('name')).toBe('A')
  expect(rows.pick('name','id')).toEqual(['A',2])
  expect(rows.slice(0,0).pick('id')).toBeUndefined()
  expect(rows.minimum('id')).toBe(1)
  expect(rows.maximum('name')).toBe('C')
  expect(rows.maximum('id')).toBe(2)
  expect(rows.slice(0,0).minimum('id')).toBeUndefined()
  expect(rows.inOrderOf('id',[3,2])).toEqual([a,c])
  expect(rows.inOrderOf('id',[1,1])).toEqual([b,b])
  expect(inOrderOf(rows, 'id', [1,3,1], { filter: false })).toEqual([b,a,c])
})
