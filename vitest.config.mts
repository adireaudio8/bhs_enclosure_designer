import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The app's own '@/...' imports (tsconfig paths), so a test can load a route as Next.js does.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
