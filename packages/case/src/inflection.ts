import { camelize, underscore } from './string.js'
import { pluralize, singularize } from '../../inflections.js'

export { pluralize, singularize }
export const tableize = (text: string) => pluralize(underscore(text))
export const classify = (text: string) => camelize(singularize(text.replace(/.*\./, '')))
