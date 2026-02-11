import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Generate a single CSS file associated with the entry
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // Force consistent filenames for WP enqueuing (no hashes)
        entryFileNames: 'bundle.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: (assetInfo) => {
          // Keep the main style.css with a fixed name
           if (assetInfo.name === 'style.css') return 'style.css';
           return 'assets/[name].[ext]';
        },
      }
    }
  }
})
