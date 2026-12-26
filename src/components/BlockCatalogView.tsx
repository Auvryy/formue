import { useMemo, useState } from 'react';
import { Check, Plus, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import {
  BLOCK_CATEGORIES,
  BLOCK_VARIANTS,
  type BlockCategoryId,
  type BlockVariant,
} from '../presets';
import { MAX_SELECTED_BLOCKS } from '../core/schema';

interface BlockCatalogViewProps {
  selectedBlocks: string[];
  onToggleBlock: (blockId: string) => void;
  onOpenSpecBag: () => void;
}

type FilterTab = 'all' | 'selected' | BlockCategoryId;

function BlockLivePreview({ variant }: { variant: BlockVariant }) {
  switch (variant.id) {
    case 'kpi-activity:minimal-kpi':
      return (
        <div className="pv-divider-top pt-3">
          <div className="pv-muted-text text-[11.5px]">Monthly Recurring</div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="pv-heading pv-mono text-[22px] font-semibold">$48,200</span>
            <span className="pv-success-text pv-mono text-[11px] font-medium">+12.4%</span>
          </div>
        </div>
      );

    case 'kpi-activity:card-spark-kpi':
      return (
        <div className="pv-card pv-card-compact space-y-2">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="pv-muted-text">Quota usage</span>
            <span className="pv-mono font-medium">74%</span>
          </div>
          <div className="pv-heading pv-mono text-[20px] font-semibold">148k / 200k</div>
          <div className="flex items-center gap-[2px]" aria-hidden="true">
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} data-filled={i < 12} className="pv-tick h-2.5 flex-1 rounded-[1px]" />
            ))}
          </div>
        </div>
      );

    case 'kpi-activity:activity-feed':
      return (
        <div className="pv-card pv-card-compact space-y-2 text-[12px]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
              <span>Invoice #1048 paid</span>
            </span>
            <span className="pv-muted-text pv-mono text-[11px]">2m ago</span>
          </div>
          <div className="pv-divider-top flex items-center justify-between gap-2 pt-2">
            <span className="flex items-center gap-2">
              <span className="pv-warning-dot h-1.5 w-1.5 rounded-full" />
              <span>Webhook retry queued</span>
            </span>
            <span className="pv-muted-text pv-mono text-[11px]">19m ago</span>
          </div>
        </div>
      );

    case 'product-card:editorial-portrait':
      return (
        <div className="mx-auto max-w-[200px] space-y-2">
          <div className="pv-block-media flex h-24 items-end justify-between p-2.5">
            <span className="pv-muted-text pv-mono text-[10px]">01 / OBJECT</span>
          </div>
          <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
            <span className="font-medium">Desk Lamp 02</span>
            <span className="pv-mono font-medium">$140</span>
          </div>
          <div className="pv-divider-top flex items-center justify-between pt-1.5 text-[11px]">
            <span className="pv-muted-text">Matte aluminum</span>
            <span className="font-medium">Add →</span>
          </div>
        </div>
      );

    case 'product-card:saas-catalog':
      return (
        <div className="pv-card pv-card-compact space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="pv-brand-mark flex h-7 w-7 items-center justify-center text-[11px] font-semibold">
              A
            </span>
            <div>
              <div className="text-[12.5px] font-medium">Audit Logs</div>
              <div className="pv-muted-text text-[11px]">90-day immutable stream</div>
            </div>
          </div>
          <div className="pv-divider-top flex items-center justify-between pt-2 text-[12px]">
            <span className="pv-mono font-medium">$29 / mo</span>
            <span className="pv-btn-row">Enable</span>
          </div>
        </div>
      );

    case 'product-card:horizontal-row':
      return (
        <div className="pv-card pv-card-compact flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="pv-block-media h-11 w-11 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-[12.5px] font-medium">Mono Keycap Set</div>
              <div className="pv-muted-text truncate text-[11px]">PBT · In stock</div>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <div className="pv-mono text-[12.5px] font-medium">$68</div>
          </div>
        </div>
      );

    case 'search-toolbar:command-search':
      return (
        <div className="pv-input flex items-center justify-between gap-2 text-[12.5px]">
          <span className="pv-muted-text flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>Search workspace…</span>
          </span>
          <span className="pv-badge pv-mono text-[10px]">Ctrl+K</span>
        </div>
      );

    case 'search-toolbar:segmented-toolbar':
      return (
        <div className="pv-divider-bottom flex items-center justify-between gap-2 pb-2.5">
          <div className="pv-block-track inline-flex items-center p-0.5 text-[11px]">
            <span className="pv-block-pill-active px-2 py-0.5 font-medium">All</span>
            <span className="pv-muted-text px-2 py-0.5">Active</span>
            <span className="pv-muted-text px-2 py-0.5">Draft</span>
          </div>
          <span className="pv-btn-row text-[11px]">Sort ↓</span>
        </div>
      );

    case 'search-toolbar:active-chip-bar':
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <span className="pv-badge">
            <span>Status: Paid</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-badge">
            <span>Region: EU</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-muted-text ml-1 text-[11px] underline">Clear all</span>
        </div>
      );

    case 'buttons:solid-outline':
      return (
        <div className="flex flex-wrap items-center gap-2">
          <span className="pv-btn-primary">Publish release</span>
          <span className="pv-btn-secondary">Preview</span>
        </div>
      );

    case 'buttons:ghost-danger':
      return (
        <div className="flex flex-wrap items-center gap-2">
          <span className="pv-btn-ghost">Reset filters</span>
          <span className="pv-btn-danger">Delete project</span>
        </div>
      );

    case 'buttons:icon-button':
      return (
        <div className="flex items-center gap-2">
          <span className="pv-btn-secondary px-2.5" aria-hidden="true">
            <Search className="h-3.5 w-3.5" />
          </span>
          <span className="pv-btn-secondary px-2.5" aria-hidden="true">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
          <span className="pv-btn-primary px-2.5" aria-hidden="true">
            <Plus className="h-3.5 w-3.5" />
          </span>
        </div>
      );

    case 'headers-footers:minimal-header':
      return (
        <div className="pv-card pv-card-compact flex items-center justify-between gap-2 text-[12px]">
          <div className="flex items-center gap-3">
            <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px] font-semibold">
              F
            </span>
            <span className="font-medium">Product</span>
            <span className="pv-muted-text">Docs</span>
          </div>
          <span className="pv-btn-primary h-7 px-2.5 text-[11px]">Start</span>
        </div>
      );

    case 'headers-footers:editorial-footer':
      return (
        <div className="pv-divider-top grid grid-cols-3 gap-3 pt-3 text-[11px]">
          <div>
            <div className="font-medium">Studio</div>
            <div className="pv-muted-text mt-1">Minimal tools.</div>
          </div>
          <div className="space-y-1">
            <div className="font-medium">Product</div>
            <div className="pv-muted-text">Changelog</div>
            <div className="pv-muted-text">Pricing</div>
          </div>
          <div className="space-y-1">
            <div className="font-medium">Company</div>
            <div className="pv-muted-text">Privacy</div>
            <div className="pv-muted-text">Status</div>
          </div>
        </div>
      );

    case 'headers-footers:app-status-bar':
      return (
        <div className="pv-block-status-bar pv-mono flex items-center justify-between px-3 py-1.5 text-[10.5px]">
          <span className="flex items-center gap-1.5">
            <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
            <span>Synced · main</span>
          </span>
          <span className="pv-muted-text">Ctrl+K</span>
        </div>
      );

    case 'pricing:flat-two-col':
      return (
        <div className="grid grid-cols-2 gap-2.5 text-[11.5px]">
          <div className="pv-card pv-card-compact space-y-1">
            <div className="font-medium">Starter</div>
            <div className="pv-mono text-[16px] font-semibold">$0</div>
            <div className="pv-muted-text text-[10.5px]">3 workspaces</div>
          </div>
          <div className="pv-card pv-card-compact space-y-1">
            <div className="font-medium">Pro</div>
            <div className="pv-mono text-[16px] font-semibold">$19</div>
            <div className="pv-muted-text text-[10.5px]">Unlimited seats</div>
          </div>
        </div>
      );

    case 'pricing:featured-ink':
      return (
        <div className="pv-block-featured p-3 space-y-2 text-[12px]">
          <div className="flex items-center justify-between">
            <span className="font-medium">Team Plan</span>
            <span className="pv-badge text-[10px]">Recommended</span>
          </div>
          <div className="pv-mono text-[18px] font-semibold">$49 / mo</div>
          <span className="pv-btn-primary h-7 w-full justify-center text-[11.5px]">Upgrade</span>
        </div>
      );

    case 'pricing:horizontal-plans':
      return (
        <div className="pv-divider-top space-y-2 pt-2.5 text-[12px]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-medium">Compute</div>
              <div className="pv-muted-text text-[11px]">Per 1M edge requests</div>
            </div>
            <span className="pv-mono font-medium">$0.50</span>
          </div>
          <div className="pv-divider-top flex items-center justify-between gap-2 pt-2">
            <div>
              <div className="font-medium">Storage</div>
              <div className="pv-muted-text text-[11px]">Per GB / month</div>
            </div>
            <span className="pv-mono font-medium">$0.08</span>
          </div>
        </div>
      );

    case 'forms-states:stacked-form':
      return (
        <div className="space-y-2 text-[11.5px]">
          <div className="font-medium">Project name</div>
          <div className="pv-input flex items-center text-[12px]">atelier-core</div>
          <div className="flex justify-end pt-0.5">
            <span className="pv-btn-primary h-7 px-3 text-[11px]">Save</span>
          </div>
        </div>
      );

    case 'forms-states:auth-shell':
      return (
        <div className="pv-card pv-card-compact mx-auto max-w-[210px] space-y-2 text-[11.5px]">
          <div className="font-medium">Sign in</div>
          <div className="pv-btn-primary h-7 w-full justify-center text-[11px]">
            Continue with GitHub
          </div>
          <div className="pv-muted-text text-center text-[10.5px]">Zero repo permissions</div>
        </div>
      );

    case 'forms-states:empty-state':
      return (
        <div className="pv-block-empty space-y-2 p-3.5 text-[12px]">
          <div className="font-medium">No webhooks configured</div>
          <div className="pv-muted-text text-[11px]">Add an endpoint to receive build events.</div>
          <span className="pv-btn-secondary h-7 px-2.5 text-[11px]">+ Add endpoint</span>
        </div>
      );

    case 'overlays-feedback:inline-alert':
      return (
        <div className="pv-block-alert px-3 py-2.5 text-[12px]">
          <div className="font-medium">API token rotates in 3 days</div>
          <div className="pv-muted-text mt-0.5 text-[11px]">Generate a replacement key to avoid downtime.</div>
        </div>
      );

    case 'overlays-feedback:top-banner':
      return (
        <div className="pv-block-status-bar flex items-center justify-between gap-2 px-3 py-2 text-[11.5px]">
          <span className="truncate">v2.6 catalog is live with 27 blocks.</span>
          <span className="font-medium underline">Notes</span>
        </div>
      );

    case 'overlays-feedback:modal-toast':
      return (
        <div className="pv-overlay-surface p-3 text-[11.5px]">
          <div className="font-medium">Revoke secret key?</div>
          <div className="pv-muted-text mt-1 text-[11px]">Active clients will stop authenticating.</div>
          <div className="mt-2.5 flex justify-end gap-1.5">
            <span className="pv-btn-secondary h-7 px-2.5 text-[11px]">Cancel</span>
            <span className="pv-btn-danger h-7 px-2.5 text-[11px]">Revoke</span>
          </div>
        </div>
      );

    case 'nav-patterns:underline-tabs':
      return (
        <div className="pv-divider-bottom flex items-center gap-4 text-[12px]">
          <span className="pv-block-tab-active pb-2 font-medium">Overview</span>
          <span className="pv-muted-text pb-2">Deployments</span>
          <span className="pv-muted-text pb-2">Logs</span>
        </div>
      );

    case 'nav-patterns:segmented-pills':
      return (
        <div className="pv-block-track inline-flex items-center p-0.5 text-[11.5px]">
          <span className="pv-block-pill-active px-2.5 py-1 font-medium">Day</span>
          <span className="pv-muted-text px-2.5 py-1">Week</span>
          <span className="pv-muted-text px-2.5 py-1">Month</span>
        </div>
      );

    case 'nav-patterns:breadcrumbs':
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <span className="pv-muted-text">Workspace</span>
          <span className="pv-muted-text">/</span>
          <span className="pv-muted-text">Billing</span>
          <span className="pv-muted-text">/</span>
          <span className="font-medium">Invoices</span>
        </div>
      );

    default:
      return null;
  }
}

export function BlockCatalogView({
  selectedBlocks,
  onToggleBlock,
  onOpenSpecBag,
}: BlockCatalogViewProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const selectedSet = useMemo(() => new Set(selectedBlocks), [selectedBlocks]);

  const visibleBlocks = useMemo(() => {
    if (filter === 'all') return BLOCK_VARIANTS;
    if (filter === 'selected') return BLOCK_VARIANTS.filter((b) => selectedSet.has(b.id));
    return BLOCK_VARIANTS.filter((b) => b.category === filter);
  }, [filter, selectedSet]);

  const atCap = selectedBlocks.length >= MAX_SELECTED_BLOCKS;

  return (
    <div className="pv-stack" data-testid="preview-blocks-catalog">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="pv-heading text-[22px] font-semibold leading-tight">
            Component Catalog
          </h1>
          <p className="pv-muted-text mt-1 text-[13.5px]">
            Preview real sections with your active tokens. Add any pattern to your Spec Bag to compile into SKILL.md &amp; COMPONENTS.md.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSpecBag}
          data-testid="catalog-open-bag-btn"
          className="pv-btn-primary pressable"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Spec Bag ({selectedBlocks.length})</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div
        role="group"
        aria-label="Filter UI block categories"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          data-active={filter === 'all' ? 'true' : 'false'}
          onClick={() => setFilter('all')}
          className="pv-btn-row pressable"
        >
          All ({BLOCK_VARIANTS.length})
        </button>
        <button
          type="button"
          data-active={filter === 'selected' ? 'true' : 'false'}
          onClick={() => setFilter('selected')}
          className="pv-btn-row pressable"
        >
          In Spec ({selectedBlocks.length})
        </button>
        {BLOCK_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            data-active={filter === cat.id ? 'true' : 'false'}
            onClick={() => setFilter(cat.id)}
            className="pv-btn-row pressable"
          >
            {cat.shortLabel}
          </button>
        ))}
      </div>

      {visibleBlocks.length === 0 ? (
        <div className="pv-block-empty space-y-2 p-6 text-[13px]">
          <div className="font-medium">Your Spec Bag is empty</div>
          <p className="pv-muted-text text-[12.5px]">
            Pick product cards, search bars, buttons, footers, or pricing layouts to include them in your compiled agent skills.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="pv-btn-secondary pressable"
          >
            Browse all {BLOCK_VARIANTS.length} blocks
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleBlocks.map((variant) => {
            const added = selectedSet.has(variant.id);
            const disabled = !added && atCap;
            return (
              <div
                key={variant.id}
                className="pv-block-shell flex flex-col justify-between gap-3 p-4"
              >
                <div className="pv-block-stage flex min-h-[112px] flex-col justify-center p-3.5">
                  <BlockLivePreview variant={variant} />
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium leading-snug">{variant.name}</div>
                    <div className="pv-muted-text mt-0.5 text-[12px] leading-snug">
                      {variant.description}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-pressed={added}
                    disabled={disabled}
                    data-testid={`block-toggle-${variant.id}`}
                    onClick={() => onToggleBlock(variant.id)}
                    className={`pressable shrink-0 ${
                      added ? 'pv-btn-primary' : 'pv-btn-secondary'
                    } disabled:opacity-40`}
                  >
                    {added ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
