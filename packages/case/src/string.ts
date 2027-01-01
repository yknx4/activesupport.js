export const upcaseFirst = (text: string) => text.replace(/^./u, c => c.toUpperCase())
export const downcaseFirst = (text: string) => text.replace(/^./u, c => c.toLowerCase())

export function camelize(text: string, first: 'upper' | 'lower' = 'upper') {
  const start = first === 'lower' ? downcaseFirst(text) : text.replace(/^[a-z]/, c => c.toUpperCase())
  return start.replace(/([_/])([a-z\d]*)/gi, (_, sep: string, part: string) =>
    (sep === '/' ? '::' : '') + upcaseFirst(part.toLowerCase()))
}
export { camelize as camelcase }

export function underscore(text: string) {
  if (!/[A-Z-]|::/.test(text)) return text
  return text.replace(/::/g, '/').replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z\d])([A-Z])/g, '$1_$2').replace(/-/g, '_').toLowerCase()
}
export const dasherize = (text: string) => text.replace(/_/g, '-')
export function demodulize(text: string) { return text.split('::').pop() ?? '' }
export function deconstantize(text: string) { return text.split('::').slice(0, -1).join('::') }
export function foreignKey(text: string, separate = true) {
  return underscore(demodulize(text)) + (separate ? '_id' : 'id')
}

interface HumanOptions { capitalize?: boolean; keepIdSuffix?: boolean }
export function humanize(text: string, options: boolean | HumanOptions = {}) {
  const { capitalize = true, keepIdSuffix = false } = typeof options === 'boolean' ? { capitalize: options } : options
  let result = text.replace(/_/g, ' ').trimStart()
  if (!keepIdSuffix && text.endsWith('_id')) result = result.replace(/ id$/, '')
  result = result.toLowerCase()
  return capitalize ? upcaseFirst(result) : result
}
export function titleize(text: string, options: Pick<HumanOptions, 'keepIdSuffix'> = {}) {
  return humanize(underscore(text), options).replace(/(^|[^\p{L}\p{N}_'’])(\p{Ll})/gu, (_, prefix: string, letter: string) =>
    prefix + letter.toUpperCase())
}
export { titleize as titlecase }
export const capitalize = (text: string) => text.replace(/\b[a-z]/g, c => c.toUpperCase())
export const headerize = (text: string) => capitalize(dasherize(underscore(text)))

export function safeConstantize(path: string, scope: object): unknown {
  let current: unknown = scope
  for (const name of path.replace(/^::/, '').split('::')) {
    if (!/^[A-Z]\w*$/.test(name) || current === null ||
      (typeof current !== 'object' && typeof current !== 'function') || !Object.hasOwn(current, name)) return undefined
    current = Reflect.get(current, name)
  }
  return current
}
export function constantize(path: string, scope: object): unknown {
  const value = safeConstantize(path, scope)
  if (value === undefined) throw new ReferenceError('Unknown constant: ' + path)
  return value
}
