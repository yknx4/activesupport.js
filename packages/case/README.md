# @activesupport.js/case

English Active Support inflections, naming and transliteration without runtime
dependencies.

```sh
npm install @activesupport.js/case@1
```

```js
import { underscore } from '@activesupport.js/case/string'
import { classify, pluralize } from '@activesupport.js/case/inflection'
import { parameterize } from '@activesupport.js/case/transliteration'

underscore('Admin::OrderItem') // 'admin/order_item'
classify('order_items') // 'OrderItem'
pluralize('person', 2) // 'people'
parameterize('Crème brûlée', { separator: '_' }) // 'creme_brulee'
```

- `/string` provides `camelize` (`camelcase`), `underscore`, `dasherize`,
  `demodulize`, `deconstantize`, `foreignKey`, `upcaseFirst`, `downcaseFirst`,
  `capitalize`, `headerize`, `humanize` and `titleize` (`titlecase`). Use
  `camelize(value, 'lower')` or
  `humanize(value, { keepIdSuffix: true, capitalize: false })`.
  `constantize(path, scope)` resolves own properties in an explicit namespace.
  `safeConstantize` returns undefined for missing names.
- `/inflection` provides `pluralize`, `singularize`, `tableize` and `classify`
  using Rails' default English rules. A count of 1 leaves the input unchanged.
  Custom Rails inflection registries are application-specific.
- `/transliteration` provides `transliterate`, `parameterize` and `slugify`.
  Unicode normalization and English I18n approximations convert supported
  characters. Other non-ASCII characters use `?` by default. Pass a replacement
  as the second argument to `transliterate`. Slugs accept `separator` and
  `preserveCase`.

Use `/pure` for all functions, `/prototype/<family>` to install one family or
the package root for all string extensions.

```html
<script type="module">
  import 'https://cdn.jsdelivr.net/npm/@activesupport.js/case@1.0.0/dist/prototype/inflection.js'
  console.log('people'.singularize()) // 'person'
</script>
```

See LICENSE-Rails and LICENSE-I18n for rule attribution.
