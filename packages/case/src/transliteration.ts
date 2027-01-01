import { transliterate as convert, slugify as slug } from 'transliteration'

export const transliterate = (text: string) => convert(text.normalize('NFC'))
export const slugify = (text: string) => slug(text)
export interface ParameterizeOptions {
  preserveCase?: boolean
  separator?: string
}
export function parameterize(text: string, { preserveCase = false, separator = '-' }: ParameterizeOptions = {}) {
  let result = transliterate(text).replace(/[^a-z0-9_-]+/gi, () => separator)
  if (separator) result = result.split(separator).filter(Boolean).join(separator)
  return preserveCase ? result : result.toLowerCase()
}
