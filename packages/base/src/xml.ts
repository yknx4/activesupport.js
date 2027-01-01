import { singularize } from '../../inflections.js'
import { isPlainObject } from './presence.js'

interface XmlOptions {
  root?: string
  children?: string
  dasherize?: boolean
  skipInstruct?: boolean
  skipTypes?: boolean
}

export function toXml(value: unknown, options: XmlOptions = {}) {
  const doc = new DOMParser().parseFromString('<root/>', 'application/xml')
  function tag(name: string, item: unknown, children?: string): Element {
    const key = options.dasherize === false ? name : name.replace(/_/g, '-')
    const element = doc.createElement(key)
    const type = (kind: string) => {
      if (!options.skipTypes) element.setAttribute('type', kind)
    }
    if (item === null || item === undefined) {
      element.setAttribute('nil', 'true')
    } else if (Array.isArray(item)) {
      type('array')
      const child = children ?? singularize(name)
      for (const entry of item) element.appendChild(tag(child, entry))
    } else if (isPlainObject(item)) {
      for (const [k, v] of Object.entries(item)) element.appendChild(tag(k, v))
    } else if (item instanceof Date) {
      type('dateTime')
      element.textContent = item.toISOString()
    } else if (typeof item === 'number' || typeof item === 'boolean' || typeof item === 'string') {
      if (typeof item === 'number') type(Number.isInteger(item) ? 'integer' : 'float')
      if (typeof item === 'boolean') type('boolean')
      if (item === '') type('string')
      element.textContent = String(item)
    } else {
      throw new TypeError('Unsupported XML value')
    }
    return element
  }
  const root = options.root ?? (Array.isArray(value) ? 'objects' : 'hash')
  const xml = new XMLSerializer().serializeToString(tag(root, value, options.children))
  return options.skipInstruct ? xml : '<?xml version="1.0" encoding="UTF-8"?>\n' + xml
}

function readElement(element: Element): unknown {
  const type = element.getAttribute('type') ?? ''
  if (type === 'yaml' || type === 'symbol') throw new TypeError('Disallowed XML type: ' + type)
  if (element.getAttribute('nil') === 'true') return null
  const children = Array.from(element.children)
  if (type === 'array') return children.map(readElement)
  if (children.length) {
    const entries = new Map<string, unknown[]>()
    for (const child of children) {
      const key = child.tagName.replace(/-/g, '_')
      const group = entries.get(key) ?? []
      group.push(readElement(child))
      entries.set(key, group)
    }
    return Object.fromEntries(Array.from(entries, ([key, items]) => [key, items.length === 1 ? items[0] : items]))
  }
  const text = element.textContent
  switch (type) {
    case 'integer': return Number.parseInt(text, 10)
    case 'decimal':
    case 'float': return Number(text)
    case 'boolean': return text === 'true' || text === '1'
    case 'date':
    case 'datetime':
    case 'dateTime': return new Date(text)
    case 'string': return text
    default: return text || null
  }
}

export function fromXml(xml: string): Record<string, unknown> {
  if (/<!DOCTYPE/i.test(xml)) throw new TypeError('XML document types are not supported')
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const root = doc.documentElement
  if (root.localName === 'parsererror') throw new SyntaxError('Invalid XML')
  return { [root.tagName.replace(/-/g, '_')]: readElement(root) }
}
