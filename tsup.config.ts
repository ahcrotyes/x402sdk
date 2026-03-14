import { defineConfig } from 'tsup'

export default defineConfig({
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'], // Output both formats
    dts: true,              // Generate TypeScript declarations
    clean: true,
    bundle: true,
    minify: false,
})
