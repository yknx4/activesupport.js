# @activesupport.js/base

Rails helpers for JavaScript values and collections. Zero runtime dependencies.

```sh
npm install @activesupport.js/base@1
```

```js
import { blank, presence } from '@activesupport.js/base/presence'
import { inGroupsOf, pluck } from '@activesupport.js/base/array'
import { deepMerge, toQuery } from '@activesupport.js/base/object'

blank(false) // true
presence(0) // 0
inGroupsOf([1, 2, 3], 2) // [[1, 2], [3, null]]
pluck([{ id: 1 }, { id: 2 }], 'id') // [1, 2]
deepMerge({ a: { b: 1 } }, { a: { c: 2 } }) // { a: { b: 1, c: 2 } }
toQuery({ q: 'ruby gems', page: 2 }) // 'page=2&q=ruby+gems'
```

Use `/pure` for all functions or select a path below. In a browser, import e.g.
`https://cdn.jsdelivr.net/npm/@activesupport.js/base@1.0.0/dist/array.js` from a
module script.

- **`/string`** `squish`, `stripHeredoc`, `indent`, `remove`, `truncate`,
  `truncateWords`, `truncateBytes`, `first`, `last`, `from`, `to`, `exclude`,
  `reverse`, `chomp`, `lines`, `center`, `ljust`, `rjust`, `hex`, `oct`.
  Truncation accepts `{ omission }`. Text and word limits also accept
  `separator`. Byte limits require `TextEncoder` and `Intl.Segmenter`.
- **`/presence`** `blank`, `present`, `presence`, `inCollection`, `presenceIn`
  and `inquiry`. Blank includes nullish values, false, whitespace, empty arrays,
  plain records, maps and sets. `inquiry(['prod']).is('prod')` returns true.
- **`/array`** `wrap`, `from`, `to`, `second` through `fifth`, `fortyTwo`,
  `secondToLast`, `thirdToLast`, `including`, `excluding`, `without`, `exclude`,
  `split`, `inGroups`, `inGroupsOf`, `many`, `sole`, `pluck`, `pick`, `minimum`,
  `maximum`, `indexBy`, `indexWith`, `inOrderOf`, `compactBlank`, `toSentence`,
  `toFs`, `toParam` and `toQuery`. Pass false as the third grouping argument to
  skip padding. `extract` and `extractOptions` remove their results from the
  input.
- **`/object`** `slice`, `except`, `assertValidKeys`, `deepDup` (structured
  clone), `deepMerge`, `reverseMerge`, `withDefaults`, `withIndifferentAccess`,
  `withOptions`, `withAttributes` (synchronous), `compactBlank`, `toParam` and
  `toQuery`. Transform keys or values with `transformKeys`, `transformValues`
  and their `deepTransform…` counterparts. `stringifyKeys`, `symbolizeKeys` and
  their deep variants convert between strings and symbols. Use `Symbol.for` for
  indifferent access.
- **`/number`** `multipleOf`, `ordinal`, `ordinalize`, `inMilliseconds`, binary
  `bytes` through `zettabytes` with singular aliases, `numberToPhone`,
  `numberToCurrency`, `numberToDelimited`, `numberToPercentage`,
  `numberToRounded`, `numberToHuman` and `numberToHumanSize`.
  `toFs(1234.5, 'currency', { precision: 0 })` returns `'$1,235'`. Formatting
  uses English `Intl.NumberFormat` and JavaScript numbers.
- **`/escape`** `htmlEscape`, `h`, `htmlEscapeOnce`, `jsonEscape` and
  `xmlNameEscape`. Escape for the context where the value will be inserted.
- **`/json`** `asJson` and `toJson` recursively filter records with `only` or
  `except` arrays. `toJson` escapes HTML-sensitive characters.
- **`/xml`** `toXml` and `fromXml` use `DOMParser` and `XMLSerializer`. Provide
  these globals on servers without a DOM. Supports records, arrays, scalars,
  dates and nulls. No DTD, YAML or symbol decoding.
- **`/range`** `covers`, `overlap`, `overlaps`, `sum` and `sole` take
  `[start, end, excludeEnd?]`. Use `null` for an unbounded end. `sum` and `sole`
  require finite safe integer endpoints.
- **`/random`** `base36` and `base58` use `crypto.getRandomValues` and default
  to 16 characters.

Record transforms target plain data. Use `InPlace` variants for mutation.
`extractKeys` returns the removed keys and values. `sliceInPlace` retains the
selected keys and returns the rest. In `/pure` use `arrayFrom`, `arrayTo`,
`arrayExclude`, `arrayToFs` and `rangeSole` for overlapping names.

## Extensions

```js
import '@activesupport.js/base/prototype/array'
import '@activesupport.js/base/prototype/object'

[1, 2, 3].toSentence() // '1, 2, and 3'
Object.blank(null) // true
```

Use `/prototype/<family>` for selected methods or import
`@activesupport.js/base` for all extensions. `/range` and `/random` are
function-only. `/prototype/presence` installs `isBlank` and `isPresent` on
supported built-ins. Record methods are static on `Object`. All module paths
have TypeScript declarations.
