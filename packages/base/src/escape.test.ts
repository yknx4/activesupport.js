import { expect, it } from 'vitest'
import './prototype/escape.js'

it('escapes HTML, preserving entities only on request', () => {
  expect("<&>'\"".htmlEscape()).toBe('&lt;&amp;&gt;&#39;&quot;')
  expect('&amp;'.h()).toBe('&amp;amp;')
  expect("<&>'\"".htmlEscapeOnce()).toBe('&lt;&amp;&gt;&#39;&quot;')
  expect('&amp; &#12; &#xFe; &bad &; &#xyz;'.htmlEscapeOnce()).toBe('&amp; &#12; &#xFe; &amp;bad &amp;; &amp;#xyz;')
})
it('escapes HTML-sensitive JSON characters and XML names', () => {
  expect('"<>&\u2028\u2029"'.jsonEscape()).toBe('"\\u003c\\u003e\\u0026\\u2028\\u2029"')
  expect('1<tag:a.b-2!'.xmlNameEscape()).toBe('__tag:a.b-2_')
  expect('@a中文💡'.xmlNameEscape()).toBe('@a中文💡')
  expect('  '.xmlNameEscape()).toBe('')
})
