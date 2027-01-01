const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th', zero: 'th', many: 'th' }
export function ordinal(n: number) {
  return suffix[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]
}
export const ordinalize = (n: number) => String(n) + ordinal(n)
