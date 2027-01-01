import { jsonEscape } from './escape.js'
import { isPlainObject } from './presence.js'

interface JsonOptions {
  only?: readonly string[]
  except?: readonly string[]
}

export function asJson(value: unknown, options: JsonOptions = {}): unknown {
  if (Array.isArray(value)) return value.map((item: unknown) => asJson(item, options))
  if (isPlainObject(value)) {
    const { only, except } = options
    const entries = Object.entries(value).filter(([k]) => only ? only.includes(k) : !except?.includes(k))
    return Object.fromEntries(entries.map(([k, v]) => [k, asJson(v, options)]))
  }
  if (value instanceof Date) return value.toJSON()
  if (typeof value === 'number' && !Number.isFinite(value)) return null
  if (typeof value === 'symbol') return value.description
  return value
}

// JSON.stringify can return undefined for top-level unsupported values.
const serialize: (value: unknown) => string | undefined = JSON.stringify

export function toJson(value: unknown, options?: JsonOptions) {
  const json = serialize(asJson(value, options))
  return json === undefined ? undefined : jsonEscape(json)
}
