import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

// This file lives in global-unit-tests/, so the project root is one folder up
const rootUrl = new URL('../', import.meta.url)
const fromRoot = (p: string) => fileURLToPath(new URL(p, rootUrl))

export default defineConfig({
  root: fromRoot('.'),
  plugins: [
    // Reads the "@/..." shortcut from your tsconfig.json, so tests resolve imports exactly like your app does
    tsconfigPaths({ root: fromRoot('.') }),
    react(),
  ],
  resolve: {
    alias: {
      // "server-only" throws outside a React Server Component bundle; stub it for tests
      'server-only': fromRoot('src/__tests__/serverOnlyStub.ts'),
    },
  },
  test: {
    environment: 'node', // component tests opt in to jsdom with a comment at the top of the file
    setupFiles: [fromRoot('src/__tests__/setup.ts')],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
