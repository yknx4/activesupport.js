const htmlEntities = new Map([
  ['&', '&amp;'], ['<', '&lt;'], ['>', '&gt;'], ['"', '&quot;'], ["'", '&#39;'],
])

function entity(c: string) { return htmlEntities.get(c) ?? c }
export const htmlEscape = (text: string) => text.replace(/[&<>"']/g, entity)
export { htmlEscape as h }
export function htmlEscapeOnce(text: string) {
  return text.replace(/[<>"']|&(?!(?:[a-z]+|#\d+|#x[\da-f]+);)/gi, entity)
}
export function jsonEscape(json: string) {
  return json.replace(/[<>&\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
}

// XML 1.0 NameStartChar and NameChar plus @, as allowed by Rails.
const start = /^[@:A-Z_a-z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u02ff\u0370-\u037d\u037f-\u1fff\u200c-\u200d\u2070-\u218f\u2c00-\u2fef\u3001-\ud7ff\uf900-\ufdcf\ufdf0-\ufffd\u{10000}-\u{effff}]$/u
export function xmlNameEscape(name: string) {
  if (!name.trim()) return ''
  return Array.from(name, (ch, i) => start.test(ch) || (i > 0 && /[\u{300}-\u{36f}.0-9\u00b7\u203f-\u2040-]/u.test(ch)) ? ch : '_').join('')
}
