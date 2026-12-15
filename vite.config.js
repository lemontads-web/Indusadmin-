import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Astryx is imported per component; keep one React copy when Vite
  // pre-bundles newly discovered entries during development.
  resolve: { dedupe: ['react', 'react-dom'] },
})
