export type KitArchetype = 'workspace' | 'editorial' | 'storefront' | 'studio' | 'technical';
export type KitWarmth = 'warm' | 'neutral' | 'cool';
export type KitRhythm = 'airy' | 'balanced' | 'dense';

export interface KitMeta {
  archetype: KitArchetype;
  warmth: KitWarmth;
  rhythm: KitRhythm;
  vibe: string;
  tagline: string;
  bestFor: readonly string[];
}

export const KIT_ARCHETYPE_OPTIONS: ReadonlyArray<{ id: KitArchetype; label: string }> = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'storefront', label: 'Storefront' },
  { id: 'studio', label: 'Studio' },
  { id: 'technical', label: 'Technical' },
];

export const KIT_WARMTH_OPTIONS: ReadonlyArray<{ id: KitWarmth; label: string }> = [
  { id: 'warm', label: 'Warm' },
  { id: 'neutral', label: 'Neutral' },
  { id: 'cool', label: 'Cool' },
];

export const KIT_RHYTHM_OPTIONS: ReadonlyArray<{ id: KitRhythm; label: string }> = [
  { id: 'airy', label: 'Airy' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'dense', label: 'Dense' },
];

export const KIT_META: Readonly<Record<string, KitMeta>> = {
  'pumice-desk': {
    archetype: 'workspace',
    warmth: 'neutral',
    rhythm: 'balanced',
    vibe: 'Quiet monochrome SaaS',
    tagline: 'Stone-white paper discipline with zero visual noise.',
    bestFor: ['Internal tools', 'Product workspaces', 'Client portals'],
  },
  'laid-sheet': {
    archetype: 'editorial',
    warmth: 'warm',
    rhythm: 'airy',
    vibe: 'Print monograph journal',
    tagline: 'Generous rag-paper margins built for slow reading.',
    bestFor: ['Long-form essays', 'Digital journals', 'Research notes'],
  },
  'turned-ash': {
    archetype: 'storefront',
    warmth: 'warm',
    rhythm: 'airy',
    vibe: 'Tactile object lookbook',
    tagline: 'Sunlit alabaster tiles for small-batch craft goods.',
    bestFor: ['Homeware shops', 'Ceramic studios', 'Independent makers'],
  },
  'corbel-hall': {
    archetype: 'storefront',
    warmth: 'neutral',
    rhythm: 'balanced',
    vibe: 'Exhibition placard catalog',
    tagline: 'Taut architectural lattice punctuated by vermilion.',
    bestFor: ['Gallery catalogs', 'Furniture archives', 'Design editions'],
  },
  'slipcase-index': {
    archetype: 'technical',
    warmth: 'warm',
    rhythm: 'airy',
    vibe: 'Archival reference docs',
    tagline: 'Bookbinding clarity for specs, guides, and APIs.',
    bestFor: ['Documentation sites', 'Handbooks', 'Design specs'],
  },
  'flax-ledger': {
    archetype: 'workspace',
    warmth: 'warm',
    rhythm: 'balanced',
    vibe: 'Calm linen treasury',
    tagline: 'Approachable warmth paired with crisp tabular numbers.',
    bestFor: ['Invoicing', 'Accounting desks', 'Operations ledgers'],
  },
  'vernier-ops': {
    archetype: 'technical',
    warmth: 'cool',
    rhythm: 'dense',
    vibe: 'Anodized release console',
    tagline: 'Blueprint navy built for rapid scanning and triage.',
    bestFor: ['Release trackers', 'DevOps consoles', 'Queue monitors'],
  },
  'pawl-console': {
    archetype: 'workspace',
    warmth: 'neutral',
    rhythm: 'dense',
    vibe: 'Keyboard issue tracker',
    tagline: 'Sharp graphite chrome engineered for daily speed.',
    bestFor: ['Issue tracking', 'Engineering teams', 'Support desks'],
  },
  'lampblack-room': {
    archetype: 'studio',
    warmth: 'warm',
    rhythm: 'airy',
    vibe: 'Nocturnal editorial studio',
    tagline: 'Plum-charcoal depth framed by refined serif type.',
    bestFor: ['Creative agencies', 'Portfolios', 'Case studies'],
  },
  'shale-ledger': {
    archetype: 'workspace',
    warmth: 'cool',
    rhythm: 'balanced',
    vibe: 'Midnight billing suite',
    tagline: 'Cool nickel ink over calm executive card layers.',
    bestFor: ['Executive metrics', 'Subscription billing', 'SaaS analytics'],
  },
  'baryta-dark': {
    archetype: 'studio',
    warmth: 'warm',
    rhythm: 'airy',
    vibe: 'Fine-art darkroom gallery',
    tagline: 'Fiber-print contrast warmed by kiln clay highlights.',
    bestFor: ['Photography sites', 'Media libraries', 'Film lookbooks'],
  },
  'fiducial-ops': {
    archetype: 'technical',
    warmth: 'neutral',
    rhythm: 'dense',
    vibe: 'Industrial telemetry grid',
    tagline: 'Calibrated hard edges for high-signal instrument data.',
    bestFor: ['Observability', 'Telemetry tables', 'Hardware consoles'],
  },
};

export function getKitMeta(slug: string | null | undefined): KitMeta | null {
  if (!slug) return null;
  return KIT_META[slug] ?? null;
}
