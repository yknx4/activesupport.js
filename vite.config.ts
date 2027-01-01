import { existsSync, readdirSync } from 'node:fs'
import { transformAsync } from '@babel/core'
import { defineConfig } from 'vitest/config'

const entry = Object.fromEntries(
  (existsSync('src') ? readdirSync('src', { recursive: true, encoding: 'utf8' }) : [])
    .filter(path => /^[\w/]+\.ts$/.test(path))
    .map(path => [path.slice(0, -3), 'src/' + path]),
)

export default defineConfig({
  build: {
    lib: { entry, formats: ['es', 'cjs'] },
    license: { fileName: 'LICENSES.md' },
    // Vite's syntax floor is newer than some browsers in "cover 99%".
    target: false,
  },
  plugins: [{
    name: 'browserslist',
    apply: 'build',
    async renderChunk(code) {
      const result = await transformAsync(code, {
        compact: true,
        presets: [['@babel/preset-env', { modules: false }]],
      })
      return result?.code
    },
  }],
  test: {
    include: ['packages/*/src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.ts', 'packages/shared.ts'],
      exclude: ['**/*.test.ts'],
      reporter: ['text', 'lcov', 'json-summary'],
      thresholds: { branches: 90, lines: 90, statements: 90, functions: 90 },
    },
  },
})
