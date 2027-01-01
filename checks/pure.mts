import { blank } from '@activesupport.js/base/pure'
import { tableize } from '@activesupport.js/case/pure'
import { toDate } from '@activesupport.js/date/pure'

blank(tableize('Person'))
toDate('2024-01-01')
// @ts-expect-error Pure modules must not augment globals.
' hello '.squish()
// @ts-expect-error Pure modules must not augment globals.
'Person'.tableize()
// @ts-expect-error Pure modules must not augment globals.
new Date().midnight()
