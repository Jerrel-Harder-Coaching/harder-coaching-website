/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' zorgt dat de app werkt op een root én op een subpad (/routinebuilder/).
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 900 },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', pool: 'forks', teardownTimeout: 2000 },
})
