// =============================================================
// Vite Configuration
// =============================================================
// Tells Vite: "this is a React app" and "when the frontend
// calls /api/*, forward those requests to the BFF server."
//
// That forwarding is called a "proxy" — it lets the frontend
// dev server (port 5173) talk to the backend (port 8080)
// without running into cross-origin (CORS) issues.
// =============================================================

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Any request to /api/* gets forwarded to the BFF
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
