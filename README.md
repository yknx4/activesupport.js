# ActiveSupport.js

[![CI](https://github.com/yknx4/activesupport.js/actions/workflows/tests.yml/badge.svg)](https://github.com/yknx4/activesupport.js/actions/workflows/tests.yml)

[Ruby on Rails core extensions](https://guides.rubyonrails.org/active_support_core_extensions.html) for JavaScript and TypeScript. Import a family of functions, or opt in to methods on built-in types. Each package ships ES modules, CommonJS and TypeScript declarations.

| Package | Examples | Runtime dependencies |
| --- | --- | --- |
| [@activesupport.js/base](packages/base/README.md) | `blank`, `squish`, `pluck`, `deepMerge`, `toQuery`, `numberToCurrency`, ranges and serialization | None |
| [@activesupport.js/case](packages/case/README.md) | `camelize`, `pluralize`, `classify`, `parameterize` | None |
| [@activesupport.js/date](packages/date/README.md) | `advance`, `allWeek`, `inTimeZone`, `days`, `toFs` | `temporal-polyfill` |

## Install only what you use

```sh
npm install @activesupport.js/base@1
```

### Functions

The first argument is the value. Family imports keep unrelated code out of the module graph. Use `/pure` for a package's complete function API.

```js
import { pluck } from '@activesupport.js/base/array'
import { squish } from '@activesupport.js/base/string'

const people = [{ name: '  Ada   Lovelace' }, { name: 'Grace Hopper ' }]
pluck(people, 'name').map(squish) // ['Ada Lovelace', 'Grace Hopper']
```

```js
const { presence } = require('@activesupport.js/base/presence')
presence('  ') ?? 'anonymous' // 'anonymous'
```

### Prototype extensions

```js
import '@activesupport.js/base/prototype/string'

'  Ada   Lovelace'.squish() // 'Ada Lovelace'
```

Import a package root such as `@activesupport.js/base` once at application startup to install all its extensions. Existing properties are skipped. New methods are non-enumerable, writable and configurable. Record helpers are static on `Object` so `Object.prototype` stays untouched. Prototype declarations apply across a TypeScript program. Libraries should use function imports to avoid global changes.

### Browser modules

After npm publication, use a versioned URL on an npm CDN. These examples use jsDelivr. No loader, import map or global variable is required.

```html
<script type="module">
  import { squish } from 'https://cdn.jsdelivr.net/npm/@activesupport.js/base@1.0.0/dist/string.js'
  import 'https://cdn.jsdelivr.net/npm/@activesupport.js/case@1.0.0/dist/prototype/inflection.js'

  console.log(squish('  two    words '), 'person'.pluralize())
</script>
```

For cdnjs or self-hosting, distribute the **entire `dist/` tree** for each version, preserving relative paths and hashed chunks. Import the family's `.js` entry file. cdnjs listing is a separate [submission](https://github.com/cdnjs/packages/blob/master/CONTRIBUTING.md). Use the file URLs shown in its catalog once available.

Vite and Babel use the Browserslist query `cover 99%` for syntax. The locked browser data totals 97.54% of global usage, so 99% is a target. Browser imports require native ES modules. Provide missing platform APIs for the families you load, including `Object.hasOwn`, `Array.at`, `String.matchAll`, `Intl.Segmenter`, `structuredClone` and Web Crypto where used. See each package for details.

## Rails compatibility

The reference is Active Support **8.1.4.1** with English defaults. Use camelCase names, options objects and callbacks. For example, `in_groups_of` becomes `inGroupsOf` and `on_weekend?` becomes `isOnWeekend`. Missing values usually become `undefined`. Padding and serialized nulls use `null`.

Use native `at`, `startsWith`, `endsWith`, `RegExp.dotAll`, `Object.keys`, optional chaining and type checks where JavaScript already provides the operation. Strings are immutable. Ruby class loading, VM hooks, filesystem and thread extensions, implicit HTML trust and arbitrary Ruby object deserialization are outside this browser API. See [migration notes](CHANGELOG.md) for behavior changes.

## Development and release

Use Node 26 and npm. Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run build`, `npm run lint` and `npm run check:packages`. Run focused tests with `npm test -- packages/base/src/array.test.ts`. CI exercises Node 24 and 26 in UTC and America/New_York, the packed distributions, strict type-aware Oxlint, dependency audit, Vitest V8 coverage and Stryker. Lines, branches, statements, functions and mutation score each require at least 90%.

Version the root and workspaces together. After review and merge, publish the stable GitHub release for the matching `vX.Y.Z` tag on main. The [release workflow](.github/workflows/release.yml) reruns CI, checks the tag and ancestry, then publishes the packed artifacts via npm trusted publishing. Each npm package must trust GitHub Actions for `yknx4/activesupport.js`, workflow `release.yml`, no environment, with `npm publish` permission.

[MIT](LICENSE) · Ale Ornelas. See the package license files for Rails and I18n attribution.
