import { blank } from '@activesupport.js/base/pure'
import { tableize } from '@activesupport.js/case/pure'
import { toDate } from '@activesupport.js/date/pure'

blank(tableize('Person'))
toDate('2024-01-01')

// Fail compilation if a pure import introduces any of these methods.
export const clean: [
  'squish' extends keyof string ? true : false,
  'tableize' extends keyof string ? true : false,
  'midnight' extends keyof Date ? true : false,
] = [false, false, false]
