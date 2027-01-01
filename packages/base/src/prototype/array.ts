import { install } from '../../../shared.js'
import type { Connectors } from '../array.js'
import * as arrays from '../array.js'
const { wrap, ...methods } = arrays

declare global {
  interface ArrayConstructor {
    wrap: typeof wrap
  }
  interface Array<T> {
    from(position: number): T[]
    to(position: number): T[]
    second(): T | undefined
    third(): T | undefined
    fourth(): T | undefined
    fifth(): T | undefined
    fortyTwo(): T | undefined
    secondToLast(): T | undefined
    thirdToLast(): T | undefined
    exclude(value: T): boolean
    including(...values: (T | readonly T[])[]): T[]
    excluding(...values: (T | readonly T[])[]): T[]
    without(...values: (T | readonly T[])[]): T[]
    inGroups(size: number, fill?: T | null | false): (T | null)[][]
    inGroupsOf(size: number, fill?: T | null | false): (T | null)[][]
    split(separator?: T | ((item: T) => boolean) | null): T[][]
    extract(predicate: (item: T) => boolean): T[]
    extractOptions(): Record<string, unknown>
    compactBlank(): T[]
    toSentence(options?: Connectors): string
    toParam(): string
    toQuery(key: string): string
    toFs(this: { id: string | number }[], format?: 'db'): string
    toFormattedS(this: { id: string | number }[], format?: 'db'): string
    many(predicate?: (item: T) => boolean): boolean
    sole(): T
    indexBy(key: (item: T) => PropertyKey): Record<string, T>
    indexWith<K extends PropertyKey, V>(this: K[], value: V | ((key: K) => V)): Record<string, V>
    pluck<K extends keyof T>(key: K): T[K][]
    pluck<K extends keyof T>(key: K, ...more: K[]): T[K][][]
    pick<K extends keyof T>(key: K): T[K] | undefined
    pick<K extends keyof T>(key: K, ...more: K[]): T[K][] | undefined
    minimum<K extends keyof T>(key: K): T[K] | undefined
    maximum<K extends keyof T>(key: K): T[K] | undefined
    inOrderOf<K extends keyof T>(key: K, series: readonly T[K][], options?: { filter?: boolean }): T[]
  }
}
if (!Object.hasOwn(Array, 'wrap')) Object.defineProperty(Array, 'wrap', { value: wrap, configurable: true, writable: true })
install(Array.prototype, methods)
