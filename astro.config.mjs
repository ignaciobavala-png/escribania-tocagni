// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { execSync } from 'node:child_process';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// lastmod del sitemap: fecha del ultimo commit que toco la landing. Antes era la
// fecha del build y cambiaba con cada deploy del panel; Google deja de creerle
// a un lastmod que cambia siempre. (Auditoria SEO 2026-12-01, B2.)
const LANDING = [
  'src/pages/index.astro', 'src/layouts/Layout.astro', 'src/styles/global.css',
  'src/data/servicios.ts', 'src/data/faqs.ts', 'src/data/contacto.ts',
  ...['Header', 'Hero', 'QuienesSomos', 'Servicios', 'Faq', 'Contacto', 'Schema'].map(
    (c) => `src/components/${c}.astro`,
  ),
];
let landingLastmod;
try {
  landingLastmod = execSync(`git log -1 --format=%cs -- ${LANDING.join(' ')}`).toString().trim();
} catch {}
landingLastmod ||= new Date().toISOString().slice(0, 10);

// https://astro.build/config
export default defineConfig({
  // Dominio definitivo. Lo consumen el canonical y las etiquetas og: de
  // Layout.astro via Astro.site. Si cambia, se cambia solo aca.
  site: 'https://escribaniatocagni.com',
  // El adapter habilita el render on-demand de /api/chat (con
  // `export const prerender = false`). Las paginas siguen pre-renderizadas:
  // agregar el adapter NO cambia el sitio a SSR, solo permite rutas sueltas.
  adapter: cloudflare({ imageService: 'compile' }),
  // React entra solo para la isla del chatbot (ChatWidget.tsx).
  integrations: [react()],
  // Mismos pesos que se pedian a Google Fonts. Google entrega un archivo
  // variable por familia, asi que los pesos no suman descargas. Solo latin y
  // solo normal: no hay italicas.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Cinzel',
      cssVariable: '--font-cinzel',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Playfair Display',
      cssVariable: '--font-playfair',
      weights: [400, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    define: { __LANDING_LASTMOD__: JSON.stringify(landingLastmod) },
  },
});
