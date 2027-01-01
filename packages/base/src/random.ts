function randomString(length: number, alphabet: string): string {
  if (!Number.isSafeInteger(length) || length < 0) throw new RangeError('Expected a non-negative integer')
  // Discard the incomplete final bucket so every symbol has the same probability.
  const limit = 256 - 256 % alphabet.length
  const bytes = new Uint8Array(Math.min(length, 65536))
  let result = ''
  while (result.length < length) {
    const sample = crypto.getRandomValues(bytes.subarray(0, length - result.length))
    for (const byte of sample) {
      if (byte < limit) result += alphabet.charAt(byte % alphabet.length)
    }
  }
  return result
}
export const base36 = (length = 16) => randomString(length, '0123456789abcdefghijklmnopqrstuvwxyz')
export const base58 = (length = 16) => randomString(length, '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz')
