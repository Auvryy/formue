import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

declare const process: { env: Record<string, string | undefined> };

const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://auvryy.github.io').replace(/\/+$/, '');
const RAW_BASE_PATH = process.env.BASE_PATH || '/';
const BASE_PATH = RAW_BASE_PATH.endsWith('/') ? RAW_BASE_PATH : `${RAW_BASE_PATH}/`;
// Fail-closed CSP seam: static builds ALWAYS inject <meta> CSP (connect-src 'none').
// Cloudflare V2 edge builds explicitly set FORMUE_EDGE_CSP=true to delegate CSP to edge HTTP headers.
const USE_EDGE_CSP = process.env.FORMUE_EDGE_CSP === 'true';

const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

function productionSecurityMetaPlugin(): Plugin {
  return {
    name: 'formue-production-security-meta',
    apply: 'build',
    transformIndexHtml(html) {
      const ogImageUrl = `${SITE_ORIGIN}${BASE_PATH}og.png`;
      const ogTag = `<meta property="og:image" content="${ogImageUrl}" />`;
      let next = html;
      if (!USE_EDGE_CSP) {
        const cspTag = `<meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />`;
        if (next.includes('<meta charset="UTF-8" />')) {
          next = next.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${cspTag}`);
        } else {
          next = next.replace('<head>', `<head>\n    ${cspTag}`);
        }
      }
      next = next.replace('</head>', `    ${ogTag}\n  </head>`);
      return next;
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), productionSecurityMetaPlugin()],
  base: BASE_PATH,
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'icons-vendor';
          }
          if (id.includes('node_modules/fflate/')) {
            return 'zip-vendor';
          }
          return undefined;
        },
      },
    },
  },
});
