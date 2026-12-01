// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Sitio 100 % estático: Astro genera HTML en build y cada herramienta corre en el navegador.
export default defineConfig({
  site: 'https://tools.rossmel.com',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      i18n: { defaultLocale: 'es', locales: { es: 'es', en: 'en' } },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // El worker del conversor usa import() dinámico: necesita formato ES (el IIFE por defecto no lo permite)
    worker: { format: 'es' },
    // Los codificadores WebAssembly de jSquash cargan su .wasm con new URL(): el pre-empaquetado
    // de Vite en desarrollo rompe esas rutas, así que se excluyen
    optimizeDeps: { exclude: ['@jsquash/avif', '@jsquash/jpeg', '@jsquash/webp', '@jsquash/oxipng', 'heic-to', 'pdfjs-dist'] },
  },
});
