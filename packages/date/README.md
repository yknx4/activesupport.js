# @activesupport.js/date

Active Support calendar math, durations and formatting with native Date and
Temporal. Includes a Temporal fallback for engines that need it.

```sh
npm install @activesupport.js/date@1
```

```js
import { advance, allWeek } from '@activesupport.js/date/date'
import { months } from '@activesupport.js/date/number'
import { toFs } from '@activesupport.js/date/format'

const start = new Date(2024, 0, 31, 12)
const end = advance(start, months(1))
toFs(end, 'db') // '2024-02-29 12:00:00'
const [monday, sunday] = allWeek(start)
```

Calendar arithmetic uses the host time zone. One calendar day preserves the
local hour across daylight saving changes when possible. Adding 24 hours
advances exactly 86,400 seconds. Operations return new dates. JavaScript dates
store milliseconds. The Temporal implementation requires BigInt and Intl
time-zone data.

- **`/date`** `advance`, `since` and `ago` accept seconds, a `Duration` or a
  units object such as `{ months: 1, days: 2 }`. `change` accepts individual
  fields, with months numbered 1–12. Changing the hour resets minutes, seconds
  and milliseconds unless supplied.
- **`/date`** `beginningOf…` and `endOf…` for minute, hour, day, week, month,
  quarter and year. `allDay`, `allWeek`, `allMonth`, `allQuarter` and `allYear`
  return inclusive pairs. Aliases include `midnight`, `noon` and `midday`.
- **`/date`** `nextDay` through `nextYear` and corresponding `prev…` methods,
  `nextWeekday`, `prevWeekday`, `nextOccurring`, `prevOccurring`, `daysAgo`
  through `yearsAgo` and `…Since`. Weekdays are 0 (Sunday) to 6 (Saturday).
  Weeks start Monday by default. `nextWeek(date, 5, true)` preserves the time on
  Friday of the next week.
- **`/date`** `isToday`, `isTomorrow`, `isYesterday`, `isPast`, `isFuture`,
  `isAfter`, `isBefore`, `isOnWeekday`, `isOnWeekend`, `quarter`,
  `daysToWeekStart`, `secondsSinceMidnight`, `secondsUntilEndOfDay` and
  `secFraction`. `inTimeZone(date, zone)`, `toTime` and `toDateTime` return
  Temporal zoned values. `utc` copies the instant.
- **`/calendar`** `current`, `yesterday`, `tomorrow`, `daysInMonth`,
  `daysInYear` and `rfc3339`.
- **`/string`** `toDate` parses ISO input to a Date. `toTime`, `toDateTime` and
  `inTimeZone` return a Temporal.ZonedDateTime. An optional zone selects the
  local interpretation of strings without offsets.
- **`/number`** Singular and plural milliseconds, seconds, minutes, hours, days,
  weeks, fortnights, months and years. Durations support `ago`, `since`,
  `until`, `fromNow`, `before`, `after`, `inSeconds` through `inYears` and
  `iso8601`. Scalar conversions use mean Gregorian months and years. Use
  `Duration.parse` from `/pure` for ISO durations.
- **`/format`** `toFs` (`toFormattedS`), `xmlschema`, `readableInspect` and
  `formattedOffset`. Formats include `db`, `number`, `time`, `short`, `long`,
  `longOrdinal`, `rfc822`, `rfc2822`, `iso8601`, `inspect`, `usec` and `nsec`.
  Pass `{ dateOnly: true }` as the third argument for calendar output.

Use `/pure` for all functions, including `parseTime` and `parseDateTime` for
string inputs. Import `/prototype/date` to install date and calendar helpers,
`/prototype/format` for formatting, `/prototype/string` for parsing or
`/prototype/number` for durations. The package root installs all four.

```html
<script type="module">
  import 'https://cdn.jsdelivr.net/npm/@activesupport.js/date@1.0.0/dist/prototype/number.js'
  console.log((2).weeks().fromNow())
</script>
```
