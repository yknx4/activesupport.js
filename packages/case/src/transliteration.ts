// English I18n approximations without canonical decompositions (see LICENSE-I18n).
const exceptions: Record<string, string> = {
  Æ: 'AE', Ð: 'D', '×': 'x', Ø: 'O', Þ: 'Th', ß: 'ss', ẞ: 'SS', æ: 'ae', ð: 'd', ø: 'o', þ: 'th',
  Đ: 'D', đ: 'd', Ħ: 'H', ħ: 'h', ı: 'i', Ĳ: 'IJ', ĳ: 'ij', ĸ: 'k', Ŀ: 'L', ŀ: 'l', Ł: 'L', ł: 'l',
  ŉ: "'n", Ŋ: 'NG', ŋ: 'ng', Œ: 'OE', œ: 'oe', Ŧ: 'T', ŧ: 't',
}

export function transliterate(text: string, replacement = '?') {
  return text.normalize('NFC').replace(/\P{ASCII}/gu, c => {
    if (exceptions[c]) return exceptions[c]
    if (!/[À-ž]/u.test(c) || c === '÷') return replacement
    return c.normalize('NFD').charAt(0)
  })
}

export interface ParameterizeOptions {
  preserveCase?: boolean
  separator?: string
}
export function parameterize(text: string, { preserveCase = false, separator = '-' }: ParameterizeOptions = {}) {
  let result = transliterate(text).replace(/[^a-z0-9_-]+/gi, () => separator)
  if (separator) result = result.split(separator).filter(Boolean).join(separator)
  return preserveCase ? result : result.toLowerCase()
}
export { parameterize as slugify }
