# 1.0.0

Three packages now share a release and provide both pure functions and opt-in
prototype extensions. New families include Array, Enumerable, Hash, presence,
range, escaping, random strings, JSON, XML, number formatting, calendar and
duration helpers.

## Migrating from 0.1.5

- Move runtime imports to dependencies. Continue importing a package root for
  extensions, use `/prototype/<family>` for selected methods, or import named
  functions from `/<family>` or `/pure`. Replace internal file imports with
  these public paths.
- Existing built-ins win. Native `String.at` indexes UTF-16 code units. `first`,
  `last`, `from` and `to` work in code points. `remove` removes all matches.
  `truncateBytes` respects grapheme boundaries.
- Review generated titles, slugs and table names. Casing, English plurals and
  transliteration follow Rails defaults. Non-Latin text no longer uses a
  romanization dictionary. Check persisted URLs before regenerating slugs.
- Replace Luxon values with native `Date`, `Temporal.ZonedDateTime` and the
  package's `Duration`. For example, use
  `toDateTime(date, 'UTC').epochMilliseconds` in place of
  `date.toDateTime().toUTC().toMillis()`. Invalid ISO input throws. `advance`
  accepts a units object, a duration or a number of seconds.
- `yearsSince` moves forward. `nextWeek` and `prevWeek` select the start of the
  requested weekday in the adjacent week. Use `weeksSince(date, 1)` to preserve
  the wall-clock time and weekday. `change` resets smaller time fields, and
  end-of-period results have millisecond precision.
- The date root also installs numeric durations. Pure functions and their
  declarations leave built-ins alone.

The build uses npm workspaces, strict TypeScript, Vite, Vitest, type-aware
Oxlint and Stryker. Stable releases publish through GitHub Actions OIDC.
