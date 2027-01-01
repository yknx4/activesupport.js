import { describe, expect, it } from 'vitest'
import './prototype/string.js'
import { reverse, squish } from './string.js'
describe('String Helpers', () => {
  describe('remove', () => {
    it('should remove pattern', () => expect('Hello World'.remove(/Hello /)).toEqual('World'))
  })
  describe('squish', () => {
    it('should remove spaces and trails', () => expect(' \n  foo\n\r \t bar \n'.squish()).toEqual('foo bar'))
  })

  describe('truncate', () => {
    it('should return string if lenght is greater', () => expect('foo'.truncate(4)).toEqual('foo'))
    it('should truncate with only lenght', () => expect('Oh dear! Oh dear! I shall be late!'.truncate(20)).toEqual('Oh dear! Oh dear!...'))
    it('should truncate with ommision', () => expect('Oh dear! Oh dear! I shall be late!'.truncate(20, { omission: '&hellip;' })).toEqual('Oh dear! Oh &hellip;'))
    it('should truncate with string separator', () => expect('Oh dear! Oh dear! I shall be late!'.truncate(18, { separator: ' ' })).toEqual('Oh dear! Oh...'))
    it('should truncate with regex separator', () => expect('Oh dear! Oh dear! I shall be late!'.truncate(18, { separator: /\s/ })).toEqual('Oh dear! Oh...'))
  })

  describe('truncateWords', () => {
    it('should return string if word count is greater', () => expect('foo'.truncateWords(2)).toEqual('foo'))
    it('should truncate words with only lenght', () => expect('Oh dear! Oh dear! I shall be late!'.truncateWords(4)).toEqual('Oh dear! Oh dear!...'))
    it('should truncate words with ommision', () => expect('Oh dear! Oh dear! I shall be late!'.truncateWords(4, { omission: '&hellip;' })).toEqual('Oh dear! Oh dear!&hellip;'))
    it('should truncate words with string separator', () => expect('Oh dear! Oh dear! I shall be late!'.truncateWords(3, { separator: '!' })).toEqual('Oh dear! Oh dear! I shall be late...'))
    it('should truncate words with regex separator', () => expect('Oh dear! Oh dear! I shall be late!'.truncateWords(4, { separator: /\s/ })).toEqual('Oh dear! Oh dear!...'))
  })

  describe('indent', () => {
    it('should indent', () => expect('  foo'.indent(2)).toEqual('    foo'))
    it('should indent with detected indent string', () => expect('foo\n\t\tbar'.indent(2)).toEqual('\t\tfoo\n\t\t\t\tbar'))
    it('should indent with given indent string', () => expect('foo'.indent(2, '\t')).toEqual('\t\tfoo'))
    it('should not indent empty lines', () => expect('foo\n\nbar'.indent(2)).toEqual('  foo\n\n  bar'))
    it('should indent empty lines if specified', () => expect('foo\n\nbar'.indent(2, undefined, true)).toEqual('  foo\n  \n  bar'))
  })

  describe('at', () => {
    const expectFrom = (input: string, position: number, expectation: string | undefined) => it(`Should get ${expectation ?? '<undefined>'} at position ${position} from <${input}>`, () => expect(input.at(position)).toEqual(expectation))

    expectFrom('hello', 0, 'h')
    expectFrom('hello', 4, 'o')
    expectFrom('hello', -1, 'o')
    expectFrom('hello', 10, undefined)
  })

  describe('from', () => {
    const expectFrom = (input: string, position: number, expectation: string | undefined) => it(`Should get ${expectation ?? '<undefined>'} from position ${position} from <${input}>`, () => expect(input.from(position)).toEqual(expectation))

    expectFrom('hello', 0, 'hello')
    expectFrom('hello', 2, 'llo')
    expectFrom('hello', -2, 'lo')
    expectFrom('hello', 10, undefined)
  })

  describe('to', () => {
    const expectFrom = (input: string, position: number, expectation: string | undefined) => it(`Should get ${expectation ?? '<undefined>'} from position ${position} from <${input}>`, () => expect(input.to(position)).toEqual(expectation))

    expectFrom('hello', 0, 'h')
    expectFrom('hello', 2, 'hel')
    expectFrom('hello', -2, 'hell')
    expectFrom('hello', 10, 'hello')
  })

  describe('first', () => {
    const expectFrom = (input: string, limit: number | undefined, expectation: string | undefined) => it(`Should get ${expectation ?? '<undefined>'} from limit ${limit ?? 1} from <${input}>`, () => expect(input.first(limit)).toEqual(expectation))

    expectFrom('hello', undefined, 'h')
    expectFrom('hello', 1, 'h')
    expectFrom('hello', 2, 'he')
    expectFrom('hello', 0, '')
    expectFrom('hello', 6, 'hello')
  })

  describe('last', () => {
    const expectFrom = (input: string, limit: number | undefined, expectation: string | undefined) => it(`Should get ${expectation ?? '<undefined>'} from limit ${limit ?? 1} from <${input}>`, () => expect(input.last(limit)).toEqual(expectation))

    expectFrom('hello', undefined, 'o')
    expectFrom('hello', 1, 'o')
    expectFrom('hello', 2, 'lo')
    expectFrom('hello', 0, '')
    expectFrom('hello', 6, 'hello')
  })

  describe('chomp', () => {
    const testChomp = (input: string, expectation: string, separator?: string) => it(`chomps <${escape(input)}> to <${escape(expectation)}>. separator: <${escape(separator ?? 'undefined')}>. result: <${escape(input.chomp(separator))}>`, () => expect(input.chomp(separator)).toEqual(expectation))
    testChomp('hello', 'hello')
    testChomp('hello\n', 'hello')
    testChomp('hello\r\n', 'hello')
    testChomp('hello\n\r', 'hello\n')
    testChomp('hello\r', 'hello')
    testChomp('hello \n there', 'hello \n there')
    testChomp('hello', 'he', 'llo')
    testChomp('hello\r\n\r\n', 'hello', '')
    testChomp('hello\r\n\r\r\n', 'hello\r\n\r', '')
  })

  describe('center', () => {
    it('does nothing when width is shorter than input', () => expect('hello'.center(4)).toEqual('hello'))
    it('does center', () => expect('hello'.center(20)).toEqual('       hello        '))
    it('does center with padstr', () => expect('hello'.center(20, '123')).toEqual('1231231hello12312312'))
  })

  describe('hex', () => {
    const testHex = (input: string, expectation: number) => it(`gets hext from ${input} to ${expectation}`, () => expect(input.hex()).toEqual(expectation))
    testHex('0x0a', 10)
    testHex('-1234', -4660)
    testHex('0', 0)
    testHex('wombat', 0)
  })

  describe('lines', () => {
    it('gets lines', () => expect('hello\nworld\n'.lines()).toEqual(['hello', 'world', '']))
  })

  describe('ljust', () => {
    it('does nothing when width is shorter than input', () => expect('hello'.ljust(4)).toEqual('hello'))
    it('does justify to width to the left', () => expect('hello'.ljust(20)).toEqual('hello               '))
    it('does justify to width to the left with padstr', () => expect('hello'.ljust(20, '1234')).toEqual('hello123412341234123'))
  })

  describe('rjust', () => {
    it('does nothing when width is shorter than input', () => expect('hello'.rjust(4)).toEqual('hello'))
    it('does justify to width to the left', () => expect('hello'.rjust(20)).toEqual('               hello'))
    it('does justify to width to the left with padstr', () => expect('hello'.rjust(20, '1234')).toEqual('123412341234123hello'))
  })

  describe('oct', () => {
    const testOct = (input: string, expectation: number) => it(`gets oct from ${input} to ${expectation}`, () => expect(input.oct()).toEqual(expectation))
    testOct('123', 83)
    testOct('-377', -255)
    testOct('bad', 0)
    testOct('0377bad', 255)
  })
})

it('installs writable, non-enumerable helpers without replacing built-ins', async () => {
  const { install } = await import('../../shared.js')
  const before = Object.getOwnPropertyDescriptor(String.prototype, 'at')
  install(String.prototype, { at: () => 'changed' })
  expect(Object.getOwnPropertyDescriptor(String.prototype, 'at')).toEqual(before)
  expect(squish(' a   b ')).toBe('a b')
  expect(Object.getOwnPropertyDescriptor(String.prototype, 'squish')).toMatchObject({
    enumerable: false, configurable: true, writable: true,
  })
})
it('applies filters to every occurrence', () => {
  expect('a-a.Bba.'.remove(/a/i, '.', /b/gi)).toBe('-')
  expect('a..b'.remove('.')).toBe('ab')
  expect(' \ta   b \t c  '.squish()).toBe('a b c')
  expect('ab'.exclude('a')).toBe(false)
  expect('ab'.exclude('bcd')).toBe(true)
  expect('    foo\n  bar\n\n  baz'.stripHeredoc()).toBe('  foo\nbar\n\nbaz')
  expect('   \n  '.stripHeredoc()).toBe('   \n  ')
  expect('a\n   b'.stripHeredoc()).toBe('a\n   b')
  expect('a\nb'.indent(2, '->')).toBe('->->a\n->->b')
  expect('a.!.'.chomp('.')).toBe('a.!')
  expect('a'.chomp('.')).toBe('a')
  expect('a\n\n'.chomp()).toBe('a\n')
  expect('a\n\n'.chomp('')).toBe('a')
  expect('a b'.lines(' ')).toEqual(['a', 'b'])
})
it('slices code points and respects boundaries', () => {
  expect(reverse('🥝ab')).toBe('ba🥝')
  expect('🥝ab'.first()).toBe('🥝')
  expect('a🥝b'.last(2)).toBe('🥝b')
  expect('ab'.to(-1)).toBe('ab')
  expect('abc'.to(-5)).toBe('')
  expect('🥝ab'.to(1)).toBe('🥝a')
  expect('🥝ab'.from(1)).toBe('ab')
  expect('abc'.from(-4)).toBeUndefined()
  expect('abc'.from(3)).toBe('')
  expect(() => 'ab'.first(-1)).toThrow('negative limit')
  expect(() => 'ab'.last(-1)).toThrow('negative limit')
})
it('keeps complete words and includes a separator at the limit', () => {
  expect('hello'.truncate(5)).toBe('hello')
  expect('hello'.truncate(2)).toBe('...')
  expect('hello'.truncate(3)).toBe('...')
  expect('🥝abcd'.truncate(4)).toBe('🥝...')
  for (const separator of [' ', / /g]) {
    expect('abcdef'.truncate(5, { separator })).toBe('ab...')
    expect('a b c de'.truncate(6, { separator })).toBe('a b...')
    expect(' a bc'.truncate(4, { separator })).toBe('...')
    expect('a b'.truncateWords(2, { separator })).toBe('a b')
  }
  expect('abc def'.truncate(5, { separator: / / })).toBe('ab...')
  expect('a \t b c'.truncateWords(2)).toBe('a \t b...')
})
it('cuts by UTF-8 bytes at whole graphemes', () => {
  expect('🥝'.truncateBytes(4)).toBe('🥝')
  expect('🥝🍎'.truncateBytes(7)).toBe('🥝…')
  expect('abcde'.truncateBytes(3)).toBe('…')
  expect('ae\u0301b'.truncateBytes(3, { omission: '' })).toBe('a')
  expect('👩‍👩‍👦foo'.truncateBytes(9, { omission: '!' })).toBe('!')
  expect(() => 'abc'.truncateBytes(2)).toThrow('omission exceeds byte limit')
})

it('preserves mixed indentation and counts only nonempty word spans', () => {
  expect('\tfoo\n  bar'.stripHeredoc()).toBe('foo\n  bar')
  expect('  foo bar'.truncateWords(1)).toBe(' ...')
  expect('\tfoo\n  bar'.truncateWords(1)).toBe('\tfoo...')
  expect('a b'.truncateWords(0)).toBe('a b')
  expect('-a-b'.truncateWords(1,{ separator: '-' })).toBe('-a...')
  expect('😃a'.truncateWords(1,{ separator: '' })).toBe('😃...')
})
