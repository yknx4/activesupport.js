import { transformAsync } from '@babel/core'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  build: {
    lib: { entry: 'src/index.ts', formats: ['es', 'cjs'], fileName: 'index' },
    minify: false,
    // Vite's syntax floor is newer than some browsers in "cover 99%".
    target: false,
  },
  plugins: [{
    name: 'browserslist',
    apply: 'build',
    async renderChunk(code) {
      const result = await transformAsync(code, {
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
