import { validateTasteKit, type TasteKitV1 } from '../core/schema';

const CURATED_ORDER = [
  'monochrome-studio',
  'anodized-ops',
  'editorial-atlas',
  'slate-console',
  'archival-ledger',
  'nordic-billing',
  'atelier-crm',
  'signal-telemetry',
  'ivory-docs',
  'carbon-studio',
];

export const LANDING_FLAGSHIP_SLUGS = [
  'monochrome-studio',
  'anodized-ops',
  'editorial-atlas',
] as const;

const rawKitModules = import.meta.glob<unknown>('/registry/kits/*.json', {
  eager: true,
  import: 'default',
});

function loadValidatedKits(): TasteKitV1[] {
  const valid: TasteKitV1[] = [];
  for (const raw of Object.values(rawKitModules)) {
    const res = validateTasteKit(raw);
    if (res.ok && res.value) {
      valid.push(res.value);
    }
  }

  return valid.sort((a, b) => {
    const idxA = CURATED_ORDER.indexOf(a.slug);
    const idxB = CURATED_ORDER.indexOf(b.slug);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.slug.localeCompare(b.slug);
  });
}

export const STARTER_KITS: ReadonlyArray<TasteKitV1> = loadValidatedKits();

export const LANDING_FLAGSHIP_KITS: ReadonlyArray<TasteKitV1> = LANDING_FLAGSHIP_SLUGS.map((slug) =>
  STARTER_KITS.find((k) => k.slug === slug)
).filter((k): k is TasteKitV1 => Boolean(k));

export function getStarterKit(slug: string | null | undefined): TasteKitV1 | null {
  if (!slug) return null;
  return STARTER_KITS.find((k) => k.slug === slug) ?? null;
}
