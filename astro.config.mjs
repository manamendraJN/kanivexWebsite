// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // [Replace with the real domain once it is bought, e.g. https://alderlatch.lk]
  site: 'https://alderlatch.pages.dev',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  // Fonts are downloaded at build time and served from this site (no Google request at runtime).
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Sora',
      cssVariable: '--font-sora',
      weights: ['500', '600'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Sans',
      cssVariable: '--font-plex',
      weights: ['400', '500', '600'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],
});
