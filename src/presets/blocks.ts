export type BlockCategoryId =
  | 'heroes'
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

export const EXCLUSIVE_SLOT_CATEGORIES = new Set<BlockCategoryId>(['heroes', 'product-card']);

export function isSingleActiveSlot(category: BlockCategoryId): boolean {
  return EXCLUSIVE_SLOT_CATEGORIES.has(category);
}

export const BLOCK_CATEGORIES: ReadonlyArray<BlockCategoryMeta> = [
  {
    id: 'heroes',
    label: 'Heroes & Headers',
    shortLabel: 'Heroes',
    description: 'Split editorial intros, centered monographs, and utility headers.',
  },
  {
    id: 'product-card',
    label: 'Product & Catalog Cards',
    shortLabel: 'Product Cards',
    description: 'Portrait frames, tinted tiles, hairline index cards, and rows.',
  },
  {
    id: 'kpi-activity',
    label: 'Dashboard KPIs & Feeds',
    shortLabel: 'KPI & Feed',
    description: 'Metric strips, asymmetric summaries, and hairline activity feeds.',
  },
  {
    id: 'search-toolbar',
    label: 'Search Bars & Filters',
    shortLabel: 'Search & Filters',
    description: 'Command search inputs, segmented filters, and removable chips.',
  },
  {
    id: 'buttons',
    label: 'Button Systems',
    shortLabel: 'Buttons',
    description: 'Primary/outline pairs, ghost/destructive actions, and icon buttons.',
  },
  {
    id: 'headers-footers',
    label: 'Headers & Footers',
    shortLabel: 'Headers & Footers',
    description: 'Sticky top bars, multi-column footers, and compact status strips.',
  },
  {
    id: 'pricing',
    label: 'Pricing & Plan Cards',
    shortLabel: 'Pricing',
    description: 'Two-column comparisons, featured tiers, rows, and retainers.',
  },
  {
    id: 'forms-states',
    label: 'Forms, Auth & Empty States',
    shortLabel: 'Forms & States',
    description: 'Stacked hairline forms, minimal auth cards, and empty states.',
  },
  {
    id: 'overlays-feedback',
    label: 'Alerts, Banners & Overlays',
    shortLabel: 'Alerts & Overlays',
    description: 'Left-accent alerts, top strips, and focused modal/toast pairs.',
  },
  {
    id: 'nav-patterns',
    label: 'Tabs & Breadcrumbs',
    shortLabel: 'Nav Patterns',
    description: 'Underline tabs, segmented pill switchers, and breadcrumb trails.',
  },
];

export const BLOCK_VARIANTS: ReadonlyArray<BlockVariant> = [
  // 1. Heroes & Headers
  {
    id: 'heroes:editorial-split',
    category: 'heroes',
    name: 'Editorial Split Hero',
    description: 'Asymmetric display headline paired beside a featured visual frame.',
    tailwindSpec:
      'grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-section items-end bg-canvas py-10 [&_.media]:aspect-[4/3] [&_.media]:rounded-card [&_.media]:bg-surface-muted',
    accessibilityNote: 'Use a single <h1> and provide concise alt text on the featured frame.',
  },
  {
    id: 'heroes:centered-monograph',
    category: 'heroes',
    name: 'Centered Monograph',
    description: 'Quiet plinth title, short deck, and dual pipe-divided CTAs.',
    tailwindSpec:
      'flex flex-col items-center text-center gap-5 bg-canvas py-12 [&_.plate]:aspect-[4/5] [&_.plate]:w-64 [&_.plate]:bg-surface-muted [&_.links]:flex [&_.links]:divide-x [&_.links]:divide-line',
    accessibilityNote: 'Give each text action generous padding (>= 44px touch target on mobile).',
  },
  {
    id: 'heroes:poster-band',
    category: 'heroes',
    name: 'Poster Filter Band',
    description: 'Bold headline over a full-width accent band with inline pill filter.',
    tailwindSpec:
      'w-full bg-accent text-accent-fg px-6 py-12 flex flex-col gap-6 [&_.filter]:inline-flex [&_.filter]:items-center [&_.filter]:gap-2 [&_.filter]:rounded-badge [&_.filter]:bg-surface/20 [&_.filter]:px-3 [&_.filter]:py-1.5',
    accessibilityNote: 'Confirm >= 4.5:1 contrast on accent text and expose select labels clearly.',
  },
  {
    id: 'heroes:utility-header',
    category: 'heroes',
    name: 'Utility Workspace Header',
    description: 'Compact left title, inline metadata row, and right action pair.',
    tailwindSpec:
      'flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-4 py-4 [&_.meta]:flex [&_.meta]:items-center [&_.meta]:gap-2 [&_.meta]:text-xs [&_.meta]:text-ink-muted',
    accessibilityNote: 'Keep page title as <h1> and label secondary toolbar buttons concisely.',
  },

  // 2. Product & Catalog Cards
  {
    id: 'product-card:editorial-portrait',
    category: 'product-card',
    name: 'Framed Portrait Card',
    description: '4:5 media frame, title/price row, and hairline bottom footer.',
    tailwindSpec:
      'flex flex-col gap-3 [&_.media]:aspect-[4/5] [&_.media]:rounded-card [&_.media]:bg-surface-muted [&_.meta]:flex [&_.meta]:justify-between [&_.meta]:border-t [&_.meta]:border-line [&_.meta]:pt-2.5 [&_.meta]:tabular-nums',
    accessibilityNote: 'Keep card title as the primary interactive link with descriptive alt text.',
  },
  {
    id: 'product-card:saas-catalog',
    category: 'product-card',
    name: 'Modular Item Card',
    description: 'Emblem mark, concise summary, and top-divided price footer.',
    tailwindSpec:
      'rounded-card border border-line bg-surface p-card flex flex-col justify-between gap-4 [&_.foot]:border-t [&_.foot]:border-line [&_.foot]:pt-3',
    accessibilityNote: 'Ensure action buttons include the item name in their accessible label.',
  },
  {
    id: 'product-card:horizontal-row',
    category: 'product-card',
    name: 'Compact List Row',
    description: 'Left thumbnail, center summary, right price and action control.',
    tailwindSpec:
      'rounded-card border border-line bg-surface p-3 flex items-center gap-4 [&_.thumb]:h-14 [&_.thumb]:w-14 [&_.thumb]:shrink-0 [&_.thumb]:rounded-input [&_.thumb]:bg-surface-muted',
    accessibilityNote: 'Stack actions cleanly on <375px viewports with zero horizontal overflow.',
  },
  {
    id: 'product-card:alabaster-tile',
    category: 'product-card',
    name: 'Tinted Tile w/ Micro-Tag',
    description: 'Soft muted fill, vertical corner micro-tag, and quick-add icon.',
    tailwindSpec:
      'relative bg-surface-muted p-6 flex flex-col items-center justify-center [&_.tag]:absolute [&_.tag]:left-2.5 [&_.tag]:top-6 [&_.tag]:-rotate-90 [&_.tag]:text-xs [&_.tag]:text-ink-muted [&_.add]:absolute [&_.add]:right-3 [&_.add]:top-3 [&_.add]:rounded-badge [&_.add]:border [&_.add]:border-line',
    accessibilityNote: 'Add aria-label="Quick add <item>" to the corner icon button.',
  },
  {
    id: 'product-card:swiss-index',
    category: 'product-card',
    name: 'Hairline Index Card',
    description: 'Frameless top-ruled layout, cutout margin, and tabular code/year.',
    tailwindSpec:
      'border-t border-ink pt-3 pb-4 flex flex-col gap-4 bg-canvas [&_.cutout]:p-6 [&_.cutout]:aspect-[4/3] [&_.cutout]:bg-surface [&_.code]:text-xs [&_.code]:text-ink-muted [&_.code]:tabular-nums',
    accessibilityNote: 'Preserve logical reading order from item title to author and year.',
  },

  // 3. Dashboard KPIs & Feeds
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
    description: 'Surface card with metric figure and segmented completion track.',
    tailwindSpec:
      'rounded-card border border-line bg-surface p-card flex flex-col gap-3 [&_.track]:h-1.5 [&_.track]:bg-surface-muted',
    accessibilityNote: 'Expose role="progressbar" with aria-valuenow, aria-valuemin, and aria-valuemax.',
  },
  {
    id: 'kpi-activity:activity-feed',
    category: 'kpi-activity',
    name: 'Hairline Activity Feed',
    description: 'Chronological rows split by 1px borders and aligned timestamps.',
    tailwindSpec:
      'divide-y divide-line [&>li]:py-3 [&>li]:flex [&>li]:items-start [&>li]:justify-between [&>li]:gap-4',
    accessibilityNote: 'Render timestamps in semantic <time dateTime="..."> elements.',
  },
  {
    id: 'kpi-activity:bento-summary',
    category: 'kpi-activity',
    name: 'Asymmetric Hero Metric',
    description: '2:1 primary metric figure beside two stacked secondary readouts.',
    tailwindSpec:
      'grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-3 [&_.primary]:rounded-card [&_.primary]:border [&_.primary]:border-line [&_.primary]:bg-surface [&_.primary]:p-card [&_.stack]:flex [&_.stack]:flex-col [&_.stack]:gap-3',
    accessibilityNote: 'Associate each figure with a clear visible label and unit description.',
  },

  // 4. Search Bars & Filters
  {
    id: 'search-toolbar:command-search',
    category: 'search-toolbar',
    name: 'Inline Command Search',
    description: 'Search icon, focus ring, and right-aligned shortcut hint.',
    tailwindSpec:
      'flex h-9 items-center gap-2 rounded-input border border-line bg-surface px-3 text-sm text-ink focus-within:ring-2 focus-within:ring-accent/40',
    accessibilityNote: 'Provide a visible or sr-only <label> bound to the search input id.',
  },
  {
    id: 'search-toolbar:segmented-toolbar',
    category: 'search-toolbar',
    name: 'Segmented Filter Toolbar',
    description: 'Status toggle track left with sort and view controls right.',
    tailwindSpec:
      'flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 [&_.seg]:inline-flex [&_.seg]:rounded-button [&_.seg]:bg-surface-muted [&_.seg]:p-0.5',
    accessibilityNote: 'Use role="group" with aria-pressed on toggle filter buttons.',
  },
  {
    id: 'search-toolbar:active-chip-bar',
    category: 'search-toolbar',
    name: 'Tokenized Filter Chip Bar',
    description: 'Removable active filter pills with an inline clear action.',
    tailwindSpec:
      'flex flex-wrap items-center gap-2 [&_.chip]:inline-flex [&_.chip]:items-center [&_.chip]:gap-1.5 [&_.chip]:rounded-badge [&_.chip]:border [&_.chip]:border-line [&_.chip]:bg-surface-muted [&_.chip]:px-2 [&_.chip]:py-1 [&_.chip]:text-xs',
    accessibilityNote: 'Give each chip dismiss button aria-label="Remove <filter> filter".',
  },

  // 5. Button Systems
  {
    id: 'buttons:solid-outline',
    category: 'buttons',
    name: 'Solid Primary & Outline Pair',
    description: 'Solid accent CTA paired with a 1px bordered secondary button.',
    tailwindSpec:
      'inline-flex items-center justify-center gap-2 rounded-button px-3.5 h-9 text-sm font-medium bg-accent text-accent-fg focus-visible:ring-2 focus-visible:ring-accent/40',
    accessibilityNote: 'Maintain >= 4.5:1 foreground contrast on accent background in both modes.',
  },
  {
    id: 'buttons:ghost-danger',
    category: 'buttons',
    name: 'Ghost & Destructive Controls',
    description: 'Low-chrome ghost action paired with a restrained danger button.',
    tailwindSpec:
      'inline-flex items-center gap-1.5 rounded-button px-3 h-9 text-sm font-medium text-ink-muted hover:bg-surface-muted hover:text-ink [&.danger]:text-danger [&.danger]:border [&.danger]:border-danger/30',
    accessibilityNote: 'Always gate irreversible destructive actions behind an explicit confirmation modal.',
  },
  {
    id: 'buttons:icon-button',
    category: 'buttons',
    name: 'Labeled Icon Controls',
    description: 'Square 36px hit target with stroke icon and crisp focus ring.',
    tailwindSpec:
      'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button border border-line bg-surface text-ink hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/40',
    accessibilityNote: 'Every icon-only button must include an explicit aria-label and title.',
  },

  // 6. Headers & Footers
  {
    id: 'headers-footers:minimal-header',
    category: 'headers-footers',
    name: 'Minimal Single-Row Header',
    description: 'Sticky 52px bar with brand left, quiet nav, and one CTA.',
    tailwindSpec:
      'sticky top-0 z-30 flex h-13 w-full items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6',
    accessibilityNote: 'Wrap links in <nav aria-label="Primary"> and mark active route with aria-current="page".',
  },
  {
    id: 'headers-footers:editorial-footer',
    category: 'headers-footers',
    name: 'Multi-Column Editorial Footer',
    description: 'Brand colophon plus three quiet link columns under a 1px rule.',
    tailwindSpec:
      'border-t border-line bg-canvas px-4 py-10 sm:px-6 [&_.cols]:grid [&_.cols]:grid-cols-2 [&_.cols]:md:grid-cols-4 [&_.cols]:gap-8',
    accessibilityNote: 'Use semantic <footer> landmark with clear heading levels per link column.',
  },
  {
    id: 'headers-footers:app-status-bar',
    category: 'headers-footers',
    name: 'Compact App Status Bar',
    description: 'Bottom 32px strip showing sync state, env, and shortcut hint.',
    tailwindSpec:
      'flex h-8 items-center justify-between gap-4 border-t border-line bg-surface-muted px-4 text-xs text-ink-muted font-mono',
    accessibilityNote: 'Use role="status" aria-live="polite" on dynamic connection/sync indicators.',
  },

  // 7. Pricing & Plan Cards
  {
    id: 'pricing:flat-two-col',
    category: 'pricing',
    name: 'Flat 2-Column Comparison',
    description: 'Two-up plan cards with monospace pricing and hairline lists.',
    tailwindSpec:
      'grid grid-cols-1 md:grid-cols-2 gap-section [&_.plan]:rounded-card [&_.plan]:border [&_.plan]:border-line [&_.plan]:bg-surface [&_.plan]:p-card',
    accessibilityNote: 'Avoid decorative check icons without clear feature copy; keep tabular numerals.',
  },
  {
    id: 'pricing:featured-ink',
    category: 'pricing',
    name: 'Featured Ink-Border Tier',
    description: 'Highlights recommended plan via border-ink and solid CTA.',
    tailwindSpec:
      'rounded-card border border-ink bg-surface p-card flex flex-col gap-5 [&_.price]:text-3xl [&_.price]:font-semibold [&_.price]:tabular-nums',
    accessibilityNote: 'Label the recommended tier with plain text ("Recommended") rather than visual border alone.',
  },
  {
    id: 'pricing:horizontal-plans',
    category: 'pricing',
    name: 'Horizontal Usage Plan Rows',
    description: 'Stacked plan rows divided by 1px rules for metered pricing.',
    tailwindSpec:
      'divide-y divide-line border-y border-line [&>div]:grid [&>div]:grid-cols-1 [&>div]:sm:grid-cols-[1fr_auto_auto] [&>div]:items-center [&>div]:gap-4 [&>div]:py-5',
    accessibilityNote: 'Maintain reading order from tier name to rate to CTA across mobile and desktop.',
  },
  {
    id: 'pricing:studio-retainer',
    category: 'pricing',
    name: 'Scope Retainer Card',
    description: 'Wide two-column scope summary with milestone rate and CTA.',
    tailwindSpec:
      'rounded-card border border-line bg-surface p-card grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-section [&_.rate]:border-t [&_.rate]:md:border-t-0 [&_.rate]:md:border-l [&_.rate]:border-line [&_.rate]:md:pl-6',
    accessibilityNote: 'State billing cadence and deliverable cadence explicitly beside the rate.',
  },

  // 8. Forms, Auth & Empty States
  {
    id: 'forms-states:stacked-form',
    category: 'forms-states',
    name: 'Stacked Hairline Form',
    description: 'Top labels, 36px inputs, inline errors, and right actions.',
    tailwindSpec:
      'flex flex-col gap-4 [&_label]:text-sm [&_label]:font-medium [&_input]:h-9 [&_input]:rounded-input [&_input]:border [&_input]:border-line [&_input]:bg-surface [&_input]:px-3',
    accessibilityNote: 'Connect inline errors via aria-invalid="true" and aria-describedby.',
  },
  {
    id: 'forms-states:auth-shell',
    category: 'forms-states',
    name: 'Centered Minimal Auth Shell',
    description: 'Single-column 380px sign-in card with SSO and quiet divider.',
    tailwindSpec:
      'mx-auto w-full max-w-[380px] rounded-card border border-line bg-surface p-card flex flex-col gap-5',
    accessibilityNote: 'Set proper autocomplete attributes (email, current-password) on credential inputs.',
  },
  {
    id: 'forms-states:empty-state',
    category: 'forms-states',
    name: 'Actionable Empty State',
    description: 'Dashed surface box with muted icon, brief prompt, and one CTA.',
    tailwindSpec:
      'flex flex-col items-start gap-3 rounded-card border border-dashed border-line bg-surface-muted/40 p-8 [&_.icon]:text-ink-muted',
    accessibilityNote: 'Provide one clear primary action that resolves the empty state immediately.',
  },

  // 9. Alerts, Banners & Overlays
  {
    id: 'overlays-feedback:inline-alert',
    category: 'overlays-feedback',
    name: 'Left-Accent Inline Alert',
    description: 'Surface callout with 2px left stripe and concise copy.',
    tailwindSpec:
      'flex items-start gap-3 rounded-input border-l-2 border-line bg-surface-muted px-4 py-3 text-sm text-ink',
    accessibilityNote: 'Use role="alert" for urgent errors and role="status" for informational notices.',
  },
  {
    id: 'overlays-feedback:top-banner',
    category: 'overlays-feedback',
    name: 'Top Announcement Banner',
    description: 'Full-width 36px dismissible bar with one sentence and link.',
    tailwindSpec:
      'flex min-h-9 w-full items-center justify-between gap-3 border-b border-line bg-surface-muted px-4 py-1.5 text-xs text-ink',
    accessibilityNote: 'Include a labeled dismiss button (aria-label="Dismiss announcement").',
  },
  {
    id: 'overlays-feedback:modal-toast',
    category: 'overlays-feedback',
    name: 'Focused Modal & Toast Pair',
    description: 'Opaque 420px confirm dialog paired with a corner status toast.',
    tailwindSpec:
      'w-full max-w-[420px] rounded-card border border-line bg-surface p-card shadow-card [&_.actions]:mt-6 [&_.actions]:flex [&_.actions]:justify-end [&_.actions]:gap-2',
    accessibilityNote: 'Trap focus, close on Escape, and restore focus to the triggering control.',
  },

  // 10. Navigation Tabs & Breadcrumbs
  {
    id: 'nav-patterns:underline-tabs',
    category: 'nav-patterns',
    name: 'Editorial Underline Tabs',
    description: 'Horizontal tabs with 2px active underline on a shared 1px rule.',
    tailwindSpec:
      'flex items-center gap-6 border-b border-line [&>[aria-selected=true]]:border-b-2 [&>[aria-selected=true]]:border-ink [&>[aria-selected=true]]:text-ink [&>button]:pb-2.5 [&>button]:text-sm',
    accessibilityNote: 'Implement role="tablist", role="tab", aria-selected, and arrow-key navigation.',
  },
  {
    id: 'nav-patterns:segmented-pills',
    category: 'nav-patterns',
    name: 'Segmented Pill Switcher',
    description: 'Muted track with elevated active pill for tight view switches.',
    tailwindSpec:
      'inline-flex items-center rounded-button bg-surface-muted p-0.5 [&>[aria-selected=true]]:bg-surface [&>[aria-selected=true]]:text-ink [&>[aria-selected=true]]:shadow-card',
    accessibilityNote: 'Keep segment labels concise (1-2 words) so tabs never clip at 375px.',
  },
  {
    id: 'nav-patterns:breadcrumbs',
    category: 'nav-patterns',
    name: 'Minimal Breadcrumb Trail',
    description: 'Quiet ancestor path with slash dividers and ink current page.',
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
