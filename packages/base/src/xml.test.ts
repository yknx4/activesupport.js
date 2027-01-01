import { DOMParser, XMLSerializer } from '@xmldom/xmldom'
import { afterAll, expect, it, vi } from 'vitest'
import './prototype/xml.js'
import { fromXml, toXml } from './xml.js'

vi.stubGlobal('DOMParser', DOMParser)
vi.stubGlobal('XMLSerializer', XMLSerializer)
afterAll(() => { vi.unstubAllGlobals() })

it('writes Rails types, escapes text and round-trips data using XML DOM APIs', () => {
  const item = { user_name: 'Ada & <Bob>', enabled: false, price: 1.5, joined: new Date(0), items: [1,2], n: null, empty: '' }
  const xml = Object.toXml(item)
  expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>\n<hash>')
  expect(xml).toContain('<user-name>Ada &amp; &lt;Bob&gt;</user-name>')
  expect(xml).toContain('<items type="array"><item type="integer">1</item>')
  expect(xml).toContain('<price type="float">1.5</price>')
  expect(xml).toContain('<joined type="dateTime">1970-01-01T00:00:00.000Z</joined>')
  expect(Object.fromXml(xml)).toEqual({ hash: item })
  expect([true].toXml({skipInstruct:true})).toBe('<objects type="array"><object type="boolean">true</object></objects>')
  expect(toXml([1], { root:'list_names', children:'entry', dasherize:false, skipInstruct:true, skipTypes:true }))
    .toBe('<list_names><entry>1</entry></list_names>')
  expect(toXml([1], {root:'people'})).toContain('<person type="integer">')
  expect(toXml(undefined)).toContain('nil="true"')
  expect(() => toXml(new Set())).toThrow('Unsupported XML value')
})
it('normalizes Rails tags and rejects unsafe types and malformed XML', () => {
  expect(fromXml('<a-b><x>1</x><x>2</x><y/><z type="boolean">1</z></a-b>')).toEqual({ a_b: { x:['1','2'],y:null,z:true } })
  expect(fromXml('<x type="boolean">true</x>')).toEqual({ x: true })
  expect(fromXml('<x type="date">2024-01-01</x>')).toEqual({ x: new Date('2024-01-01') })
  expect(fromXml('<x type="datetime">2024-01-01</x>')).toEqual({ x: new Date('2024-01-01') })
  expect(fromXml('<x type="decimal">1.5</x>')).toEqual({ x: 1.5 })
  for (const kind of ['symbol', 'yaml']) {
    expect(() => fromXml('<x type="' + kind + '">value</x>')).toThrow('Disallowed XML type: ' + kind)
  }
  expect(() => fromXml('<!DOCTYPE x><x/>')).toThrow('XML document types are not supported')
  expect(() => fromXml('<parsererror/>')).toThrow('Invalid XML')
})
