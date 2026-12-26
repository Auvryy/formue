import { useMemo, type CSSProperties } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  BLOCK_VARIANTS,
  getBlockCategory,
  getBlockVariant,
  type BlockVariant,
  type TasteConfig,
} from '../presets';
import { MAX_SELECTED_BLOCKS } from '../core/schema';

interface BlockCatalogViewProps {
  config: TasteConfig;
  pvVars: CSSProperties;
  activeBlockId: string;
  selectedBlocks: string[];
  onSelectBlock: (blockId: string) => void;
  onToggleBlock: (blockId: string) => void;
  onOpenLibraryMobile?: () => void;
}

const BASE = import.meta.env.BASE_URL;
const SPECIMEN_PRODUCTS = [
  {
    id: 'lamp',
    title: 'Architectural Desk Lamp 02',
    subtitle: 'Brushed aluminum · Warm diffused LED',
    price: '$185',
    tag: 'Lighting',
    image: `${BASE}images/specimen-lamp.jpg`,
    alt: 'Brushed aluminum architectural desk lamp on travertine stone',
  },
  {
    id: 'ceramic',
    title: 'Matte Pour-Over Carafe Set',
    subtitle: 'Charcoal stoneware · 600ml vessel & cup',
    price: '$94',
    tag: 'Objects',
    image: `${BASE}images/specimen-ceramic.jpg`,
    alt: 'Matte charcoal ceramic pour-over coffee carafe and stoneware cup',
  },
  {
    id: 'desk',
    title: 'Anodized 65% Mechanical Board',
    subtitle: 'Machined silver case · Blank PBT caps',
    price: '$260',
    tag: 'Hardware',
    image: `${BASE}images/specimen-desk.jpg`,
    alt: 'Minimal silver mechanical keyboard with cloth notebook on ash wood desk',
  },
] as const;

function FullScaleBlockPreview({ variant }: { variant: BlockVariant }) {
  switch (variant.id) {
    case 'kpi-activity:minimal-kpi':
      return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { label: 'Monthly Recurring', value: '$48,200', delta: '+12.4% vs last mo' },
            { label: 'Active Workspaces', value: '1,420', delta: '+84 this week' },
            { label: 'Median API Latency', value: '142ms', delta: 'p95 · 218ms' },
          ].map((stat) => (
            <div key={stat.label} className="pv-divider-top pt-4">
              <div className="pv-muted-text text-[12px] font-medium">{stat.label}</div>
              <div className="pv-heading pv-mono mt-1.5 text-[28px] font-semibold leading-none">
                {stat.value}
              </div>
              <div className="pv-success-text pv-mono mt-2 text-[11.5px] font-medium">
                {stat.delta}
              </div>
            </div>
          ))}
        </div>
      );

    case 'kpi-activity:card-spark-kpi':
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="pv-card space-y-3">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="pv-muted-text font-medium">Compute Quota</span>
              <span className="pv-mono font-medium">74.4%</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="pv-heading pv-mono text-[28px] font-semibold">148.8k</span>
              <span className="pv-muted-text text-[13px]">of 200k requests</span>
            </div>
            <div className="flex items-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} data-filled={i < 18} className="pv-tick h-3.5 flex-1 rounded-[1.5px]" />
              ))}
            </div>
          </div>

          <div className="pv-card space-y-3">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="pv-muted-text font-medium">Storage Allocation</span>
              <span className="pv-mono font-medium">41.2%</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="pv-heading pv-mono text-[28px] font-semibold">82.4 GB</span>
              <span className="pv-muted-text text-[13px]">of 200 GB</span>
            </div>
            <div className="flex items-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} data-filled={i < 10} className="pv-tick h-3.5 flex-1 rounded-[1.5px]" />
              ))}
            </div>
          </div>
        </div>
      );

    case 'kpi-activity:activity-feed':
      return (
        <div className="pv-card">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[13.5px] font-medium">Recent Workspace Activity</span>
            <span className="pv-muted-text text-[12px]">Today</span>
          </div>
          <ul className="divide-y divide-[var(--pv-border)] text-[13px]">
            {[
              { tone: 'pv-success-dot', title: 'Invoice #1048 paid by Nordic Pay', meta: '$24,000 · Stripe', time: '2m ago' },
              { tone: 'pv-warning-dot', title: 'Webhook endpoint retry queued', meta: 'api.kestrel.cloud · attempt 2/5', time: '19m ago' },
              { tone: 'pv-success-dot', title: 'Production release v2.6 deployed', meta: 'eu-west-1 · 48s build', time: '1h ago' },
            ].map((ev) => (
              <li key={ev.title} className="flex items-start justify-between gap-4 py-3 first:pt-1 last:pb-0">
                <div className="flex items-start gap-2.5">
                  <span className={`${ev.tone} mt-1.5 h-2 w-2 shrink-0 rounded-full`} />
                  <div>
                    <div className="font-medium">{ev.title}</div>
                    <div className="pv-muted-text text-[12px]">{ev.meta}</div>
                  </div>
                </div>
                <span className="pv-muted-text pv-mono shrink-0 text-[11.5px]">{ev.time}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'product-card:editorial-portrait':
      return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {SPECIMEN_PRODUCTS.map((item) => (
            <div key={item.id} className="flex flex-col gap-3">
              <div className="pv-block-media overflow-hidden aspect-[4/3]">
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-2 text-[14px]">
                  <span className="font-medium">{item.title}</span>
                  <span className="pv-mono shrink-0 font-medium">{item.price}</span>
                </div>
                <div className="pv-muted-text mt-0.5 text-[12.5px]">{item.subtitle}</div>
              </div>
              <div className="pv-divider-top flex items-center justify-between pt-2.5 text-[12px]">
                <span className="pv-muted-text">{item.tag}</span>
                <span className="font-medium">Add to bag →</span>
              </div>
            </div>
          ))}
        </div>
      );

    case 'product-card:saas-catalog':
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { code: 'AL', name: 'Audit Logs', desc: 'Immutable 90-day event stream with S3 export.', price: '$29 / mo' },
            { code: 'SS', name: 'SAML SSO', desc: 'Okta, Entra ID, and Google Workspace directory sync.', price: '$49 / mo' },
            { code: 'ED', name: 'Edge Replicas', desc: 'Sub-25ms read replicas across 12 regional PoPs.', price: '$39 / mo' },
          ].map((mod) => (
            <div key={mod.name} className="pv-card flex flex-col justify-between gap-4">
              <div>
                <span className="pv-brand-mark inline-flex h-8 w-8 items-center justify-center text-[11.5px] font-semibold">
                  {mod.code}
                </span>
                <div className="mt-3 text-[14.5px] font-medium">{mod.name}</div>
                <p className="pv-muted-text mt-1 text-[12.5px] leading-relaxed">{mod.desc}</p>
              </div>
              <div className="pv-divider-top flex items-center justify-between pt-3 text-[12.5px]">
                <span className="pv-mono font-medium">{mod.price}</span>
                <span className="pv-btn-row">Enable</span>
              </div>
            </div>
          ))}
        </div>
      );

    case 'product-card:horizontal-row':
      return (
        <div className="space-y-3">
          {SPECIMEN_PRODUCTS.map((item) => (
            <div
              key={item.id}
              className="pv-card pv-card-compact flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="pv-block-media h-16 w-20 shrink-0 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-medium">{item.title}</div>
                  <div className="pv-muted-text mt-0.5 truncate text-[12.5px]">{item.subtitle}</div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="pv-mono text-[14px] font-medium">{item.price}</span>
                <span className="pv-btn-secondary">Add to cart</span>
              </div>
            </div>
          ))}
        </div>
      );

    case 'search-toolbar:command-search':
      return (
        <div className="mx-auto max-w-[640px]">
          <div className="pv-input flex items-center justify-between gap-3 text-[13.5px]">
            <span className="pv-muted-text flex items-center gap-2.5">
              <Search className="h-4 w-4" />
              <span>Search products, orders, customers, or jump to settings…</span>
            </span>
            <span className="pv-badge pv-mono text-[11px]">Ctrl+K</span>
          </div>
        </div>
      );

    case 'search-toolbar:segmented-toolbar':
      return (
        <div className="pv-divider-bottom flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="pv-block-track inline-flex items-center p-0.5 text-[12.5px]">
            <span className="pv-block-pill-active px-3 py-1 font-medium">All Orders</span>
            <span className="pv-muted-text px-3 py-1">Active</span>
            <span className="pv-muted-text px-3 py-1">In Review</span>
            <span className="pv-muted-text px-3 py-1">Archived</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="pv-btn-secondary">Sort: Amount ↓</span>
            <span className="pv-btn-primary">
              <Plus className="h-3.5 w-3.5" />
              <span>New order</span>
            </span>
          </div>
        </div>
      );

    case 'search-toolbar:active-chip-bar':
      return (
        <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
          <div className="pv-input flex w-56 items-center gap-2 text-[12.5px]">
            <Search className="pv-muted-text h-3.5 w-3.5" />
            <span className="pv-muted-text">Filter results…</span>
          </div>
          <span className="pv-badge">
            <span>Status: Paid</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-badge">
            <span>Region: EU West</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-badge">
            <span>Plan: Team</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-muted-text ml-1 text-[12px] underline">Clear all</span>
        </div>
      );

    case 'buttons:solid-outline':
      return (
        <div className="flex flex-wrap items-center gap-3">
          <span className="pv-btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Publish release</span>
          </span>
          <span className="pv-btn-secondary">Save draft</span>
          <span className="pv-btn-secondary">Export CSV</span>
        </div>
      );

    case 'buttons:ghost-danger':
      return (
        <div className="flex flex-wrap items-center gap-3">
          <span className="pv-btn-ghost">Reset filters</span>
          <span className="pv-btn-ghost">Cancel changes</span>
          <span className="pv-btn-danger">Delete workspace</span>
        </div>
      );

    case 'buttons:icon-button':
      return (
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="pv-btn-secondary px-2.5" aria-hidden="true">
            <Search className="h-4 w-4" />
          </span>
          <span className="pv-btn-secondary px-2.5" aria-hidden="true">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <span className="pv-btn-secondary px-2.5" aria-hidden="true">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <span className="pv-btn-primary px-2.5" aria-hidden="true">
            <Plus className="h-4 w-4" />
          </span>
        </div>
      );

    case 'headers-footers:minimal-header':
      return (
        <div className="pv-card pv-card-compact flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
                A
              </span>
              <span className="text-[14px] font-semibold">Atelier</span>
            </div>
            <div className="flex items-center gap-5 text-[13px]">
              <span className="font-medium">Catalog</span>
              <span className="pv-muted-text">Orders</span>
              <span className="pv-muted-text">Pricing</span>
              <span className="pv-muted-text">Docs</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="pv-btn-ghost">Sign in</span>
            <span className="pv-btn-primary">Get started</span>
          </div>
        </div>
      );

    case 'headers-footers:editorial-footer':
      return (
        <div className="pv-divider-top grid grid-cols-2 gap-8 pt-6 text-[13px] sm:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px] font-semibold">
                A
              </span>
              <span className="font-semibold">Atelier</span>
            </div>
            <p className="pv-muted-text mt-2 text-[12px] leading-relaxed">
              Calibrated industrial objects and quiet workspace tools.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-[12px] font-medium">Product</div>
            <div className="pv-muted-text text-[12.5px]">Catalog</div>
            <div className="pv-muted-text text-[12.5px]">Changelog</div>
            <div className="pv-muted-text text-[12.5px]">Pricing</div>
          </div>
          <div className="space-y-1.5">
            <div className="text-[12px] font-medium">Resources</div>
            <div className="pv-muted-text text-[12.5px]">Documentation</div>
            <div className="pv-muted-text text-[12.5px]">API Reference</div>
            <div className="pv-muted-text text-[12.5px]">Status</div>
          </div>
          <div className="space-y-1.5">
            <div className="text-[12px] font-medium">Company</div>
            <div className="pv-muted-text text-[12.5px]">Privacy</div>
            <div className="pv-muted-text text-[12.5px]">Security</div>
            <div className="pv-muted-text text-[12.5px]">Contact</div>
          </div>
        </div>
      );

    case 'headers-footers:app-status-bar':
      return (
        <div className="pv-block-status-bar pv-mono flex flex-wrap items-center justify-between gap-3 px-4 py-2 text-[11.5px]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="pv-success-dot h-2 w-2 rounded-full" />
              <span>Synced · production</span>
            </span>
            <span className="pv-muted-text">eu-west-1 · 142ms</span>
          </div>
          <span className="pv-muted-text">Ctrl+K Commands · Alt+D Theme</span>
        </div>
      );

    case 'pricing:flat-two-col':
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="pv-card flex flex-col justify-between gap-5">
            <div>
              <div className="text-[15px] font-medium">Starter</div>
              <div className="pv-heading pv-mono mt-2 text-[32px] font-semibold">$0</div>
              <p className="pv-muted-text mt-1 text-[12.5px]">For solo builders and side projects.</p>
              <ul className="mt-4 space-y-2 text-[12.5px]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> 3 active workspaces</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Standard webhooks</li>
              </ul>
            </div>
            <span className="pv-btn-secondary w-full justify-center">Start free</span>
          </div>
          <div className="pv-card flex flex-col justify-between gap-5">
            <div>
              <div className="text-[15px] font-medium">Pro</div>
              <div className="pv-heading pv-mono mt-2 text-[32px] font-semibold">$24<span className="pv-muted-text text-[13px] font-normal"> / mo</span></div>
              <p className="pv-muted-text mt-1 text-[12.5px]">For product teams shipping daily.</p>
              <ul className="mt-4 space-y-2 text-[12.5px]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Unlimited workspaces &amp; seats</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> 90-day audit log retention</li>
              </ul>
            </div>
            <span className="pv-btn-primary w-full justify-center">Upgrade to Pro</span>
          </div>
        </div>
      );

    case 'pricing:featured-ink':
      return (
        <div className="mx-auto max-w-[400px]">
          <div className="pv-block-featured space-y-4 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">Team Plan</span>
              <span className="pv-badge">Recommended</span>
            </div>
            <div className="pv-heading pv-mono text-[32px] font-semibold">
              $49<span className="pv-muted-text text-[13px] font-normal"> / month</span>
            </div>
            <p className="pv-muted-text text-[13px] leading-relaxed">
              Dedicated environments, SAML SSO, and priority support without noisy badges or glow.
            </p>
            <span className="pv-btn-primary w-full justify-center">Choose Team Plan</span>
          </div>
        </div>
      );

    case 'pricing:horizontal-plans':
      return (
        <div className="pv-divider-top divide-y divide-[var(--pv-border)]">
          {[
            { name: 'Edge Compute', desc: 'Per 1,000,000 worker invocations', rate: '$0.50' },
            { name: 'SQLite Storage', desc: 'Per GB stored across primary & replicas', rate: '$0.08' },
            { name: 'Asset Egress', desc: 'Global CDN delivery with cache headers', rate: '$0.02 / GB' },
          ].map((row) => (
            <div key={row.name} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <div className="text-[14px] font-medium">{row.name}</div>
                <div className="pv-muted-text text-[12.5px]">{row.desc}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="pv-mono text-[15px] font-semibold">{row.rate}</span>
                <span className="pv-btn-secondary">Estimate</span>
              </div>
            </div>
          ))}
        </div>
      );

    case 'forms-states:stacked-form':
      return (
        <div className="pv-card mx-auto max-w-[520px] space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-[12.5px] font-medium">Project name</div>
              <div className="pv-input flex items-center text-[13px]">atelier-web</div>
            </div>
            <div>
              <div className="mb-1.5 text-[12.5px] font-medium">Primary region</div>
              <div className="pv-input flex items-center text-[13px]">eu-west-1</div>
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-[12.5px] font-medium">Webhook endpoint</div>
            <div className="pv-input pv-input-error flex items-center text-[13px]">
              http://insecure.local/hook
            </div>
            <div className="pv-danger-text mt-1 text-[11.5px]">
              Endpoint must use HTTPS before enabling automatic retries.
            </div>
          </div>
          <div className="pv-divider-top flex justify-end gap-2 pt-3">
            <span className="pv-btn-secondary">Cancel</span>
            <span className="pv-btn-primary">Save settings</span>
          </div>
        </div>
      );

    case 'forms-states:auth-shell':
      return (
        <div className="pv-card mx-auto max-w-[360px] space-y-4">
          <div>
            <span className="pv-brand-mark inline-flex h-8 w-8 items-center justify-center text-[12px] font-semibold">
              A
            </span>
            <div className="pv-heading mt-3 text-[20px] font-semibold">Sign in to Atelier</div>
            <p className="pv-muted-text mt-1 text-[12.5px]">
              Access your team workspace and deployment keys.
            </p>
          </div>
          <span className="pv-btn-primary w-full justify-center">Continue with GitHub</span>
          <div className="pv-muted-text text-center text-[11.5px]">
            Public profile only · zero repository access
          </div>
        </div>
      );

    case 'forms-states:empty-state':
      return (
        <div className="pv-block-empty flex flex-col items-start gap-3 p-7">
          <div className="text-[15px] font-medium">No custom domains connected yet</div>
          <p className="pv-muted-text max-w-md text-[13px] leading-relaxed">
            Attach a domain to issue automatic TLS certificates and route traffic directly to your production deployment.
          </p>
          <span className="pv-btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Add custom domain</span>
          </span>
        </div>
      );

    case 'overlays-feedback:inline-alert':
      return (
        <div className="pv-block-alert flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]">
          <div>
            <div className="font-medium">Signing secret expires in 3 days</div>
            <div className="pv-muted-text mt-0.5 text-[12px]">
              Rotate your webhook key now to keep delivery uninterrupted.
            </div>
          </div>
          <span className="pv-btn-secondary">Rotate key</span>
        </div>
      );

    case 'overlays-feedback:top-banner':
      return (
        <div className="pv-block-status-bar flex flex-wrap items-center justify-between gap-3 px-4 py-2 text-[12.5px]">
          <span>Atelier Objects Fall Collection is now shipping across EU and US regions.</span>
          <span className="font-medium underline">View release notes →</span>
        </div>
      );

    case 'overlays-feedback:modal-toast':
      return (
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="pv-overlay-surface w-full max-w-[380px] p-5">
            <div className="pv-heading text-[16px] font-semibold">Revoke production key?</div>
            <p className="pv-muted-text mt-1.5 text-[13px] leading-relaxed">
              Active services authenticating with this key will receive 401 errors immediately.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <span className="pv-btn-secondary">Cancel</span>
              <span className="pv-btn-danger">Revoke key</span>
            </div>
          </div>

          <div className="pv-overlay-surface flex items-center gap-2.5 px-3.5 py-2.5 text-[13px]">
            <Check className="pv-success-text h-3.5 w-3.5" />
            <span>Changes saved to workspace.</span>
          </div>
        </div>
      );

    case 'nav-patterns:underline-tabs':
      return (
        <div className="pv-divider-bottom flex items-center gap-6 text-[13.5px]">
          <span className="pv-block-tab-active pb-2.5 font-medium">Overview</span>
          <span className="pv-muted-text pb-2.5">Deployments</span>
          <span className="pv-muted-text pb-2.5">Analytics</span>
          <span className="pv-muted-text pb-2.5">Settings</span>
        </div>
      );

    case 'nav-patterns:segmented-pills':
      return (
        <div className="pv-block-track inline-flex items-center p-0.5 text-[12.5px]">
          <span className="pv-block-pill-active px-3 py-1 font-medium">24 hours</span>
          <span className="pv-muted-text px-3 py-1">7 days</span>
          <span className="pv-muted-text px-3 py-1">30 days</span>
          <span className="pv-muted-text px-3 py-1">Quarter</span>
        </div>
      );

    case 'nav-patterns:breadcrumbs':
      return (
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="pv-muted-text">Workspace</span>
          <span className="pv-muted-text">/</span>
          <span className="pv-muted-text">Billing</span>
          <span className="pv-muted-text">/</span>
          <span className="font-medium">Invoice #1048</span>
        </div>
      );

    default:
      return null;
  }
}

export function BlockCatalogView({
  config,
  pvVars,
  activeBlockId,
  selectedBlocks,
  onSelectBlock,
  onToggleBlock,
  onOpenLibraryMobile,
}: BlockCatalogViewProps) {
  const selectedSet = useMemo(() => new Set(selectedBlocks), [selectedBlocks]);
  const currentIndex = useMemo(() => {
    const idx = BLOCK_VARIANTS.findIndex((b) => b.id === activeBlockId);
    return idx >= 0 ? idx : 0;
  }, [activeBlockId]);

  const variant = getBlockVariant(activeBlockId) ?? BLOCK_VARIANTS[0];
  const catLabel = getBlockCategory(variant.category)?.shortLabel ?? variant.category;
  const added = selectedSet.has(variant.id);
  const atCap = selectedBlocks.length >= MAX_SELECTED_BLOCKS;
  const disabled = !added && atCap;

  const goPrev = () => {
    const prevIdx = (currentIndex - 1 + BLOCK_VARIANTS.length) % BLOCK_VARIANTS.length;
    onSelectBlock(BLOCK_VARIANTS[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (currentIndex + 1) % BLOCK_VARIANTS.length;
    onSelectBlock(BLOCK_VARIANTS[nextIdx].id);
  };

  return (
    <div
      data-testid="preview-blocks-catalog"
      className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#efefec] p-2.5 sm:p-3.5"
    >
      <div className="mx-auto flex max-w-[1040px] flex-col gap-3">
        {/* Focused Single-Component Stage Card */}
        <div className="overflow-hidden rounded-xl border border-[#e2e2dd] bg-white shadow-[0_10px_30px_-18px_rgba(24,24,27,0.14)]">
          {/* Compact Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#efefec] px-3.5 py-3 sm:px-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-code text-[11px] font-medium text-[#6e6e73]">
                  {catLabel}
                </span>
                <span className="text-[#d4d4d0]" aria-hidden="true">·</span>
                <h1 className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-[#18181b]">
                  {variant.name}
                </h1>
              </div>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#63636b]">
                {variant.description}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              {onOpenLibraryMobile && (
                <button
                  type="button"
                  onClick={onOpenLibraryMobile}
                  className="pressable inline-flex lg:hidden h-8 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-2.5 text-[12px] font-medium text-[#18181b] hover:bg-[#f2f2f0] cursor-pointer"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-[#6e6e73]" />
                  <span>Browse</span>
                </button>
              )}

              {/* Prev / Next Stepper */}
              <div className="inline-flex items-center rounded-lg border border-[#e5e5e2] bg-[#fafaf9] p-0.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous component"
                  className="pressable inline-flex h-7 w-7 items-center justify-center rounded-md text-[#63636b] hover:bg-white hover:text-[#18181b] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="font-code px-1.5 text-[11px] text-[#6e6e73]">
                  {currentIndex + 1}/{BLOCK_VARIANTS.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next component"
                  className="pressable inline-flex h-7 w-7 items-center justify-center rounded-md text-[#63636b] hover:bg-white hover:text-[#18181b] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Primary Add / In Spec Button */}
              <button
                type="button"
                aria-pressed={added}
                disabled={disabled}
                data-testid={`stage-toggle-${variant.id}`}
                onClick={() => onToggleBlock(variant.id)}
                className={`pressable inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium cursor-pointer disabled:opacity-40 ${
                  added
                    ? 'border-[#18181b] bg-[#18181b] text-white'
                    : 'border-[#18181b] bg-white text-[#18181b] hover:bg-[#f5f5f4]'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>In Spec</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add to Site</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Live-Themed 1-Component Specimen Viewport */}
          <div className="bg-[#f7f7f5] p-3 sm:p-6">
            <div
              style={pvVars}
              data-pv-card={config.card}
              data-pv-table={config.table}
              className="pv-root pv-specimen-stage overflow-x-auto rounded-xl p-4 sm:p-8"
            >
              <FullScaleBlockPreview variant={variant} />
            </div>
          </div>

          {/* Compact Compiled Spec Metadata */}
          <div className="grid grid-cols-1 gap-3 border-t border-[#efefec] bg-[#fafaf9] px-3.5 py-3 text-[12px] sm:grid-cols-2 sm:px-5">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#6e6e73]">Tailwind v4 spec</div>
              <code className="font-code mt-1 block break-words text-[11px] leading-relaxed text-[#27272a]">
                {variant.tailwindSpec}
              </code>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#6e6e73]">Accessibility rule</div>
              <p className="mt-1 text-[12px] leading-relaxed text-[#45454b]">
                {variant.accessibilityNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
