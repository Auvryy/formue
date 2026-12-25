import type { TasteKitV1 } from '../../src/core/schema';
import type { WorkerEnv } from '../types';
import { isValidSlug, jsonResponse, normalizeOrigin } from './security';

interface KitOgRow {
  slug: string;
  author_github_id: number | null;
  author_handle: string;
  tier: 'official' | 'curated' | 'community';
  status: string;
  payload_json: string;
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderKitOgSvg(kit: TasteKitV1, authorDisplay: string): string {
  const mode = kit.config.defaultPreviewMode;
  const palette = kit.config.colors[mode];
  const altPalette = kit.config.colors[mode === 'light' ? 'dark' : 'light'];

  const safeName = escapeXml(kit.name);
  const safeSummary = escapeXml(kit.summary.slice(0, 92));
  const safeAuthor = escapeXml(authorDisplay);
  const safeMeta = escapeXml(
    `${mode === 'dark' ? 'Dark' : 'Light'} · ${kit.config.density} · ${kit.config.sidebar} · ${kit.config.card}`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F5F5F4" />
  <rect x="56" y="48" width="1088" height="534" rx="24" fill="#FFFFFF" stroke="#E7E7E4" stroke-width="2" />

  <!-- Top wordmark bar -->
  <rect x="96" y="88" width="32" height="32" rx="8" fill="#18181B" />
  <text x="142" y="112" font-family="ui-sans-serif, system-ui, sans-serif" font-size="24" font-weight="600" fill="#18181B">formue</text>
  <text x="1104" y="110" text-anchor="end" font-family="ui-monospace, monospace" font-size="16" fill="#6E6E73">formue/v1 · @${safeAuthor}</text>

  <!-- Left copy -->
  <text x="96" y="218" font-family="ui-serif, Georgia, serif" font-size="56" font-weight="500" fill="#18181B">${safeName}</text>
  <text x="96" y="264" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" fill="#63636B">${safeSummary}</text>
  <text x="96" y="314" font-family="ui-monospace, monospace" font-size="16" fill="#6E6E73">${safeMeta}</text>

  <!-- Palette swatch strip -->
  <g transform="translate(96, 360)">
    <rect x="0" y="0" width="44" height="44" rx="10" fill="${palette.bg}" stroke="#E5E5E2" />
    <rect x="56" y="0" width="44" height="44" rx="10" fill="${palette.surface}" stroke="#E5E5E2" />
    <rect x="112" y="0" width="44" height="44" rx="10" fill="${palette.text}" stroke="#E5E5E2" />
    <rect x="168" y="0" width="44" height="44" rx="10" fill="${palette.accent}" stroke="#E5E5E2" />
    <rect x="236" y="0" width="44" height="44" rx="10" fill="${altPalette.bg}" stroke="#E5E5E2" />
    <rect x="292" y="0" width="44" height="44" rx="10" fill="${altPalette.accent}" stroke="#E5E5E2" />
  </g>

  <!-- Miniature wireframe preview card on right -->
  <g transform="translate(680, 168)">
    <rect width="420" height="340" rx="16" fill="${palette.bg}" stroke="${palette.border}" stroke-width="2" />
    <rect x="16" y="16" width="94" height="308" rx="10" fill="${palette.surface}" stroke="${palette.border}" />
    <rect x="30" y="36" width="54" height="10" rx="4" fill="${palette.text}" opacity="0.85" />
    <rect x="30" y="64" width="66" height="8" rx="4" fill="${palette.textMuted}" opacity="0.45" />
    <rect x="30" y="84" width="58" height="8" rx="4" fill="${palette.textMuted}" opacity="0.35" />
    <rect x="30" y="104" width="62" height="8" rx="4" fill="${palette.textMuted}" opacity="0.35" />

    <rect x="128" y="20" width="120" height="14" rx="4" fill="${palette.text}" opacity="0.9" />
    <rect x="326" y="16" width="76" height="24" rx="6" fill="${palette.accent}" />

    <rect x="128" y="56" width="274" height="88" rx="10" fill="${palette.surface}" stroke="${palette.border}" />
    <rect x="146" y="76" width="90" height="20" rx="4" fill="${palette.text}" />
    <rect x="146" y="110" width="238" height="12" rx="4" fill="${palette.muted}" />
    <rect x="146" y="110" width="166" height="12" rx="4" fill="${palette.accent}" />

    <rect x="128" y="160" width="274" height="164" rx="10" fill="${palette.surface}" stroke="${palette.border}" />
    <line x1="144" y1="202" x2="386" y2="202" stroke="${palette.border}" />
    <line x1="144" y1="244" x2="386" y2="244" stroke="${palette.border}" />
    <line x1="144" y1="286" x2="386" y2="286" stroke="${palette.border}" />
    <rect x="146" y="176" width="110" height="10" rx="4" fill="${palette.text}" opacity="0.75" />
    <rect x="146" y="218" width="132" height="10" rx="4" fill="${palette.text}" opacity="0.65" />
    <rect x="146" y="260" width="96" height="10" rx="4" fill="${palette.text}" opacity="0.65" />
  </g>

  <!-- Footer -->
  <text x="96" y="540" font-family="ui-sans-serif, system-ui, sans-serif" font-size="16" fill="#6E6E73">Dual-mode WCAG 2.1 AA · SKILL.md + DESIGN.md + formue-tokens.css</text>
</svg>
`;
}

export async function handleKitOgSvg(slug: string, env: WorkerEnv): Promise<Response> {
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid kit slug' }, 400, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  const row = await env.DB.prepare(
    `SELECT slug, author_github_id, author_handle, tier, status, payload_json
     FROM kits WHERE slug = ?`
  )
    .bind(slug)
    .first<KitOgRow>();

  if (!row || row.status !== 'published') {
    return jsonResponse({ error: 'Kit not found' }, 404, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  const kit = JSON.parse(row.payload_json) as TasteKitV1;
  const authorDisplay =
    row.author_github_id === null && row.tier === 'community'
      ? 'Former contributor'
      : row.author_handle;

  return new Response(renderKitOgSvg(kit, authorDisplay), {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
    },
  });
}

export async function handleKitOgPage(slug: string, env: WorkerEnv): Promise<Response> {
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid kit slug' }, 400, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  const row = await env.DB.prepare(
    `SELECT slug, author_github_id, author_handle, tier, status, payload_json
     FROM kits WHERE slug = ?`
  )
    .bind(slug)
    .first<KitOgRow>();

  if (!row || row.status !== 'published') {
    return jsonResponse({ error: 'Kit not found' }, 404, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  const kit = JSON.parse(row.payload_json) as TasteKitV1;
  const origin = normalizeOrigin(env.SITE_ORIGIN);
  const ogImage = `${origin}/og/${encodeURIComponent(kit.slug)}.svg`;
  const canonicalUrl = `${origin}/#/kits/${encodeURIComponent(kit.slug)}`;
  const safeTitle = escapeXml(`${kit.name} — formue starter kit`);
  const safeDesc = escapeXml(kit.summary);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:image" content="${escapeXml(ogImage)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta http-equiv="refresh" content="0;url=${escapeXml(canonicalUrl)}" />
  </head>
  <body>
    <p>Opening <a href="${escapeXml(canonicalUrl)}">${safeTitle}</a>…</p>
  </body>
</html>
`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
