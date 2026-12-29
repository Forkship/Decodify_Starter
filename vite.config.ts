import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';


export default defineConfig(() => {

  return {
    // Relative asset URLs keep hosted local previews portable.
    base: './',
    plugins: [],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)), '~fixtures': fileURLToPath(new URL('./tests/harness', import.meta.url)),
      },
    },
    server: {
      host: 'localhost',
      port: 5210,
      strictPort: true,
      open: false,
      fs: {
        // Retain Vite's defaults and block the local reference assets.
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem,key,p12,pfx,cer,der}',
          '.npmrc',
          '.yarnrc.yml',
          '**/.git/**',
          '**/.khadok-references/**',
          '**/reference_contact_sheet.jpg',
        ],
      },
    },
    build: {
      target: 'es2022',
      assetsInlineLimit: 0,
    },
    preview: { host: 'localhost', port: 5210, strictPort: true },
  };
});
