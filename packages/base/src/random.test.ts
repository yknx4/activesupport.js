import { expect, it, vi } from 'vitest'
import { base36, base58 } from './random.js'

it('supports Rails default lengths and alphabets', () => {
  expect(base36()).toMatch(/^[0-9a-z]{16}$/)
  expect(base58()).toMatch(/^[1-9A-HJ-NP-Za-km-z]{16}$/)
  expect(base58(0)).toBe('')
  expect(() => base36(-1)).toThrow('Expected a non-negative integer')
  expect(() => base58(1.5)).toThrow(RangeError)
})
it('rejects incomplete buckets and uses fresh bytes for every retry', () => {
  const samples = [252,255,35,0,37,73]
  const random = vi.spyOn(crypto, 'getRandomValues').mockImplementation(buffer => {
    if (buffer instanceof Uint8Array) {
      if (samples.length < buffer.length) throw new Error('Unexpected read')
      buffer.set(samples.splice(0, buffer.length))
    }
    return buffer
  })
  try {
    expect(base36(4)).toBe('z011')
    expect(random).toHaveBeenCalledTimes(2)
  } finally { random.mockRestore() }
})
