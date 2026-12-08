import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // Relative base keeps the build portable: Vercel, Netlify, GitHub Pages,
    // or even opening `dist/index.html` from disk all work.
    base: './',
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      open: false,
      proxy: {
        // Let the browser reach an OpenAI-compatible gateway through this proxy.
        '/llm': {
          target: env.FREELLMAPI_URL || 'http://localhost:3001',
          changeOrigin: true,
          headers: env.FREELLMAPI_API_KEY
            ? { Authorization: `Bearer ${env.FREELLMAPI_API_KEY}` }
            : undefined,
          rewrite: (path) => path.replace(/^\/llm/, ''),
        },
      },
    },
    build: {
      target: 'es2022',
      assetsInlineLimit: 0,
    },
  };
});
