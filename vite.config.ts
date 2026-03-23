import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { readFileSync } from 'fs';

const isDev = process.env.NODE_ENV !== 'production';

// Read SDK version at build time for the settings page
let sdkVersion = 'unknown';
try {
  const pkg = JSON.parse(readFileSync(path.resolve(__dirname, 'node_modules/@athenaintel/react/package.json'), 'utf-8'));
  sdkVersion = pkg.version;
} catch { /* ignore */ }

export default defineConfig({server:{hmr:false,host:true,},
  define: {
    'import.meta.env.VITE_SDK_VERSION': JSON.stringify(sdkVersion),
  },
  plugins: [react(), tailwindcss()],
  resolve: isDev
    ? {
        alias: {
          // When using `pnpm link` for local SDK development, ensure the linked
          // package resolves React from this app's node_modules (not its own).
          // This prevents the "two copies of React" error with hooks.
          // Only applied in development — production builds use standard resolution.
          react: path.resolve(__dirname, 'node_modules/react'),
          'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
        },
      }
    : undefined,
});
