type Helper = (...args: never[]) => unknown

export type Methods<T> = {
  [K in keyof T]: T[K] extends (value: never, ...args: infer A) => infer R ? (...args: A) => R : never
}

// Leave pre-existing extensions and native methods intact, including on repeat imports.
export function install(target: object, helpers: Record<string, Helper>, asStatic = false): void {
  for (const [name, fn] of Object.entries(helpers)) {
    if (name in target) continue
    Object.defineProperty(target, name, {
      configurable: true,
      writable: true,
      value: asStatic ? fn : function (this: unknown, ...args: unknown[]): unknown {
        return Reflect.apply(fn, undefined, [this, ...args])
      },
    })
  }
}
