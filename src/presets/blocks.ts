export type BlockCategoryId =
  | 'kpi-activity'
  | 'product-card'
  | 'search-toolbar'
  | 'buttons'
  | 'headers-footers'
  | 'pricing'
  | 'forms-states'
  | 'overlays-feedback'
  | 'nav-patterns';

export interface BlockCategoryMeta {
  id: BlockCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface BlockVariant {
  id: string;
  category: BlockCategoryId;
  name: string;
  description: string;
  tailwindSpec: string;
  accessibilityNote: string;
}

export const BLOCK_CATEGORIES: ReadonlyArray<BlockCategoryMeta> = [
  {
    id: 'kpi-activity',
    label: 'Dashboard KPIs & Feeds',
    shortLabel: 'KPI & Feed',
    description: 'Metric strips, progress cards, and chronological activity feeds.',
  },
  {
    id: 'product-card',
    label: 'Product & Catalog Cards',
    shortLabel: 'Product Cards',
    description: 'Editorial portrait items, SaaS module cards, and compact catalog rows.',
  },
  {
    id: 'search-toolbar',
    label: 'Search Bars & Filters',
    shortLabel: 'Search & Filters',
    description: 'Command search inputs, segmented filter bars, and removable filter chips.',
  },
  {
    id: 'buttons',
    label: 'Button Systems',
    shortLabel: 'Buttons',
    description: 'Primary/outline button pairs, ghost/destructive actions, and icon buttons.',
  },
  {
    id: 'headers-footers',
    label: 'Headers & Footers',
    shortLabel: 'Headers & Footers',
    description: 'Sticky top headers, multi-column editorial footers, and app status bars.',
  },
  {
    id: 'pricing',
    label: 'Pricing & Plan Cards',
    shortLabel: 'Pricing',
    description: 'Two-column comparisons, ink-bordered featured tiers, and row-based usage plans.',
  },
  {
    id: 'forms-states',
    label: 'Forms, Auth & Empty States',
    shortLabel: 'Forms & States',
    description: 'Stacked hairline forms, minimal auth cards, and actionable empty states.',
  },
  {
    id: 'overlays-feedback',
    label: 'Alerts, Banners & Overlays',
    shortLabel: 'Alerts & Overlays',
    description: 'Left-accent alerts, top announcement strips, and focused modal/toast pairs.',
  },
  {
    id: 'nav-patterns',
    label: 'Tabs & Breadcrumbs',
    shortLabel: 'Nav Patterns',
    description: 'Editorial underline tabs, segmented pill switchers, and breadcrumb trails.',
  },
];

export const BLOCK_VARIANTS: ReadonlyArray<BlockVariant> = [
  // 1. Dashboard KPIs & Feeds
  {
    id: 'kpi-activity:minimal-kpi',
    category: 'kpi-activity',
    name: 'Minimal Hairline KPI',
    description: 'Flat numeric stat with tabular delta and top hairline divider.',
    tailwindSpec:
      'border-t border-line pt-4 flex flex-col gap-1 [&_.val]:text-2xl [&_.val]:font-semibold [&_.val]:tabular-nums',
    accessibilityNote: 'Pair deltas with text direction ("+12% vs last month"), never color alone.',
  },
  {
    id: 'kpi-activity:card-spark-kpi',
    category: 'kpi-activity',
    name: 'Carded KPI w/ Progress',
    description: 'Surface card with metric figure and crisp segmented completion track.',
    tailwindSpec:
      'rounded-card border border-line bg-surface p-card flex flex-col gap-3 [&_.track]:h-1.5 [&_.track]:bg-surface-muted',
    accessibilityNote: 'Expose role="progressbar" with aria-valuenow, aria-valuemin, and aria-valuemax.',
  },
  {
    id: 'kpi-activity:activity-feed',
    category: 'kpi-activity',
    name: 'Hairline Activity Feed',
    description: 'Chronological event rows separated by 1px borders with right-aligned timestamps.',
    tailwindSpec:
      'divide-y divide-line [&>li]:py-3 [&>li]:flex [&>li]:items-start [&>li]:justify-between [&>li]:gap-4',
    accessibilityNote: 'Render timestamps in semantic <time dateTime="..."> elements.',
  },

  // 2. Product & Catalog Cards
  {
    id: 'product-card:editorial-portrait',
    category: 'product-card',
    name: 'Editorial Portrait Card',
    description: '4:5 media frame, clean title/price row, and hairline bottom action.',
    tailwindSpec:
      'flex flex-col gap-3 [&_.media]:aspect-[4/5] [&_.media]:rounded-card [&_.media]:bg-surface-muted [&_.meta]:flex [&_.meta]:justify-between [&_.meta]:tabular-nums',
    accessibilityNote: 'Keep card title as the primary interactive link with descriptive alt text.',
  },
  {
    id: 'product-card:saas-catalog',
    category: 'product-card',
    name: 'Bordered SaaS Item Card',
    description: 'Structured item card with icon mark, summary, and top-divided price footer.',
    tailwindSpec:
      'rounded-card border border-line bg-surface p-card flex flex-col justify-between gap-4 [&_.foot]:border-t [&_.foot]:border-line [&_.foot]:pt-3',
    accessibilityNote: 'Ensure action buttons have explicit labels (e.g. "Add Analytics to workspace").',
  },
  {
    id: 'product-card:horizontal-row',
    category: 'product-card',
    name: 'Horizontal Compact Row',
    description: 'Thumbnail-left, details-center, and tabular price + action right for dense lists.',
    tailwindSpec:
      'rounded-card border border-line bg-surface p-3 flex items-center gap-4 [&_.thumb]:h-14 [&_.thumb]:w-14 [&_.thumb]:shrink-0 [&_.thumb]:rounded-input [&_.thumb]:bg-surface-muted',
    accessibilityNote: 'Stack actions cleanly on <375px viewports with zero horizontal overflow.',
  },

  // 3. Search Bars & Filters
  {
    id: 'search-toolbar:command-search',
    category: 'search-toolbar',
    name: 'Inline Command Search',
    description: 'Left search icon, clean focus ring, and right-aligned keyboard shortcut hint.',
    tailwindSpec:
      'flex h-9 items-center gap-2 rounded-input border border-line bg-surface px-3 text-sm text-ink focus-within:ring-2 focus-within:ring-accent/40',
    accessibilityNote: 'Provide a visible or sr-only <label> bound to the search input id.',
  },
  {
    id: 'search-toolbar:segmented-toolbar',
    category: 'search-toolbar',
    name: 'Segmented Filter Toolbar',
    description: 'Status filter track left and sort/view control right in one wrapping row.',
    tailwindSpec:
      'flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 [&_.seg]:inline-flex [&_.seg]:rounded-button [&_.seg]:bg-surface-muted [&_.seg]:p-0.5',
    accessibilityNote: 'Use role="group" with aria-pressed on toggle filter buttons.',
  },
  {
    id: 'search-toolbar:active-chip-bar',
    category: 'search-toolbar',
    name: 'Tokenized Filter Chip Bar',
    description: 'Active filter pills with single-click remove icons and inline Clear all link.',
    tailwindSpec:
      'flex flex-wrap items-center gap-2 [&_.chip]:inline-flex [&_.chip]:items-center [&_.chip]:gap-1.5 [&_.chip]:rounded-badge [&_.chip]:border [&_.chip]:border-line [&_.chip]:bg-surface-muted [&_.chip]:px-2 [&_.chip]:py-1 [&_.chip]:text-xs',
    accessibilityNote: 'Give each chip dismiss button aria-label="Remove <filter> filter".',
  },

  // 4. Button Systems
  {
    id: 'buttons:solid-outline',
    category: 'buttons',
    name: 'Solid Primary & Outline Pair',
    description: 'High-contrast accent CTA paired with crisp 1px bordered secondary button.',
    tailwindSpec:
      'inline-flex items-center justify-center gap-2 rounded-button px-3.5 h-9 text-sm font-medium bg-accent text-accent-fg focus-visible:ring-2 focus-visible:ring-accent/40',
    accessibilityNote: 'Maintain >= 4.5:1 foreground contrast on accent background in both modes.',
  },
  {
    id: 'buttons:ghost-danger',
    category: 'buttons',
    name: 'Ghost & Destructive Controls',
    description: 'Low-chrome ghost action paired with restrained semantic destructive button.',
    tailwindSpec:
      'inline-flex items-center gap-1.5 rounded-button px-3 h-9 text-sm font-medium text-ink-muted hover:bg-surface-muted hover:text-ink [&.danger]:text-danger [&.danger]:border [&.danger]:border-danger/30',
    accessibilityNote: 'Always gate irreversible destructive actions behind an explicit confirmation modal.',
  },
  {
    id: 'buttons:icon-button',
    category: 'buttons',
    name: 'Labeled Icon Controls',
    description: 'Square 36px hit target with single-weight icon and visible keyboard focus ring.',
    tailwindSpec:
      'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button border border-line bg-surface text-ink hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/40',
    accessibilityNote: 'Every icon-only button must include an explicit aria-label and title.',
  },

  // 5. Headers & Footers
  {
    id: 'headers-footers:minimal-header',
    category: 'headers-footers',
    name: 'Minimal Single-Row Header',
    description: '52px sticky bar with brand left, quiet nav links center-left, and 1 primary CTA.',
    tailwindSpec:
      'sticky top-0 z-30 flex h-13 w-full items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6',
    accessibilityNote: 'Wrap links in <nav aria-label="Primary"> and mark active route with aria-current="page".',
  },
  {
    id: 'headers-footers:editorial-footer',
    category: 'headers-footers',
    name: 'Multi-Column Editorial Footer',
    description: 'Brand colophon + 3 quiet link columns in CSS Grid with 1px top hairline.',
    tailwindSpec:
      'border-t border-line bg-canvas px-4 py-10 sm:px-6 [&_.cols]:grid [&_.cols]:grid-cols-2 [&_.cols]:md:grid-cols-4 [&_.cols]:gap-8',
    accessibilityNote: 'Use semantic <footer> landmark with clear heading levels per link column.',
  },
  {
    id: 'headers-footers:app-status-bar',
    category: 'headers-footers',
    name: 'Compact App Status Bar',
    description: '32px bottom utility strip showing sync state, environment, and keybind hint.',
    tailwindSpec:
      'flex h-8 items-center justify-between gap-4 border-t border-line bg-surface-muted px-4 text-xs text-ink-muted font-mono',
    accessibilityNote: 'Use role="status" aria-live="polite" on dynamic connection/sync indicators.',
  },

  // 6. Pricing & Plan Cards
  {
    id: 'pricing:flat-two-col',
    category: 'pricing',
    name: 'Flat 2-Column Comparison',
    description: 'Clean 2-up plan cards with monospace pricing and hairline check lists.',
    tailwindSpec:
      'grid grid-cols-1 md:grid-cols-2 gap-section [&_.plan]:rounded-card [&_.plan]:border [&_.plan]:border-line [&_.plan]:bg-surface [&_.plan]:p-card',
    accessibilityNote: 'Avoid decorative check icons without clear feature copy; keep tabular numerals.',
  },
  {
    id: 'pricing:featured-ink',
    category: 'pricing',
    name: 'Featured Ink-Border Tier',
    description: 'Emphasizes recommended plan via border-ink and solid CTA with zero neon glow.',
    tailwindSpec:
      'rounded-card border border-ink bg-surface p-card flex flex-col gap-5 [&_.price]:text-3xl [&_.price]:font-semibold [&_.price]:tabular-nums',
    accessibilityNote: 'Label the recommended tier with plain text ("Recommended") rather than visual border alone.',
  },
  {
    id: 'pricing:horizontal-plans',
    category: 'pricing',
    name: 'Horizontal Usage Plan Rows',
    description: 'Editorial stacked plan rows separated by 1px rules for transparent developer pricing.',
    tailwindSpec:
      'divide-y divide-line border-y border-line [&>div]:grid [&>div]:grid-cols-1 [&>div]:sm:grid-cols-[1fr_auto_auto] [&>div]:items-center [&>div]:gap-4 [&>div]:py-5',
    accessibilityNote: 'Maintain reading order from tier name to rate to CTA across mobile and desktop.',
  },

  // 7. Forms, Auth & Empty States
  {
    id: 'forms-states:stacked-form',
    category: 'forms-states',
    name: 'Stacked Hairline Form',
    description: 'Top-aligned labels, 36px inputs, inline validation copy, and right-aligned actions.',
    tailwindSpec:
      'flex flex-col gap-4 [&_label]:text-sm [&_label]:font-medium [&_input]:h-9 [&_input]:rounded-input [&_input]:border [&_input]:border-line [&_input]:bg-surface [&_input]:px-3',
    accessibilityNote: 'Connect inline errors via aria-invalid="true" and aria-describedby.',
  },
  {
    id: 'forms-states:auth-shell',
    category: 'forms-states',
    name: 'Centered Minimal Auth Shell',
    description: 'Focused 380px single-column sign-in card with primary OAuth and quiet divider.',
    tailwindSpec:
      'mx-auto w-full max-w-[380px] rounded-card border border-line bg-surface p-card flex flex-col gap-5',
    accessibilityNote: 'Set proper autocomplete attributes (email, current-password) on credential inputs.',
  },
  {
    id: 'forms-states:empty-state',
    category: 'forms-states',
    name: 'Actionable Empty State',
    description: 'Dashed surface container with muted icon, concise 2-line prompt, and 1 CTA.',
    tailwindSpec:
      'flex flex-col items-start gap-3 rounded-card border border-dashed border-line bg-surface-muted/40 p-8 [&_.icon]:text-ink-muted',
    accessibilityNote: 'Provide one clear primary action that resolves the empty state immediately.',
  },

  // 8. Alerts, Banners & Overlays
  {
    id: 'overlays-feedback:inline-alert',
    category: 'overlays-feedback',
    name: 'Left-Accent Inline Alert',
    description: 'Calm surface callout with 2px semantic left stripe and concise action copy.',
    tailwindSpec:
      'flex items-start gap-3 rounded-input border-l-2 border-line bg-surface-muted px-4 py-3 text-sm text-ink',
    accessibilityNote: 'Use role="alert" for urgent errors and role="status" for informational notices.',
  },
  {
    id: 'overlays-feedback:top-banner',
    category: 'overlays-feedback',
    name: 'Top Announcement Banner',
    description: 'Full-width 36px dismissible bar below header with single sentence and link.',
    tailwindSpec:
      'flex min-h-9 w-full items-center justify-between gap-3 border-b border-line bg-surface-muted px-4 py-1.5 text-xs text-ink',
    accessibilityNote: 'Include a labeled dismiss button (aria-label="Dismiss announcement").',
  },
  {
    id: 'overlays-feedback:modal-toast',
    category: 'overlays-feedback',
    name: 'Focused Modal & Toast Pair',
    description: 'Opaque 420px confirmation dialog paired with bottom-right status toast.',
    tailwindSpec:
      'w-full max-w-[420px] rounded-card border border-line bg-surface p-card shadow-card [&_.actions]:mt-6 [&_.actions]:flex [&_.actions]:justify-end [&_.actions]:gap-2',
    accessibilityNote: 'Trap focus, close on Escape, and restore focus to the triggering control.',
  },

  // 9. Navigation Tabs & Breadcrumbs
  {
    id: 'nav-patterns:underline-tabs',
    category: 'nav-patterns',
    name: 'Editorial Underline Tabs',
    description: 'Open horizontal tabs with 2px active ink underline over a shared 1px rule.',
    tailwindSpec:
      'flex items-center gap-6 border-b border-line [&>[aria-selected=true]]:border-b-2 [&>[aria-selected=true]]:border-ink [&>[aria-selected=true]]:text-ink [&>button]:pb-2.5 [&>button]:text-sm',
    accessibilityNote: 'Implement role="tablist", role="tab", aria-selected, and arrow-key navigation.',
  },
  {
    id: 'nav-patterns:segmented-pills',
    category: 'nav-patterns',
    name: 'Segmented Pill Switcher',
    description: 'Recessed tinted track with elevated white active pill for tight view switches.',
    tailwindSpec:
      'inline-flex items-center rounded-button bg-surface-muted p-0.5 [&>[aria-selected=true]]:bg-surface [&>[aria-selected=true]]:text-ink [&>[aria-selected=true]]:shadow-card',
    accessibilityNote: 'Keep segment labels concise (1-2 words) so tabs never clip at 375px.',
  },
  {
    id: 'nav-patterns:breadcrumbs',
    category: 'nav-patterns',
    name: 'Minimal Breadcrumb Trail',
    description: 'Quiet ancestor path separated by slashes with primary ink on current page.',
    tailwindSpec:
      'flex flex-wrap items-center gap-1.5 text-xs text-ink-muted [&_[aria-current=page]]:font-medium [&_[aria-current=page]]:text-ink',
    accessibilityNote: 'Wrap in <nav aria-label="Breadcrumb"> with an ordered <ol> list.',
  },
];

export const VALID_BLOCK_IDS = new Set<string>(BLOCK_VARIANTS.map((b) => b.id));

export function getBlockVariant(id: string): BlockVariant | undefined {
  return BLOCK_VARIANTS.find((b) => b.id === id);
}

export function getBlockCategory(id: BlockCategoryId): BlockCategoryMeta | undefined {
  return BLOCK_CATEGORIES.find((c) => c.id === id);
}
