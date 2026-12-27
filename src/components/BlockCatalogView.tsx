import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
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
  getCardPreset,
  getControlPreset,
  isSingleActiveSlot,
  type BlockCategoryId,
  type BlockVariant,
  type TasteConfig,
} from '../presets';
import { MAX_SELECTED_BLOCKS } from '../core/schema';
import { BlockThumbnail } from './BlockThumbnail';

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
    code: 'PG-04',
    year: '2026',
    title: 'Task Lamp No. 4',
    subtitle: 'Turned aluminum · 2700K dimmable LED',
    price: '$190',
    tag: 'Lighting',
    image: `${BASE}images/specimen-lamp.jpg`,
    alt: 'Turned aluminum architectural task lamp on travertine stone',
  },
  {
    id: 'ceramic',
    code: 'PG-07',
    year: '2026',
    title: 'Stoneware Pour-Over',
    subtitle: 'Raw iron glaze · 600 ml carafe',
    price: '$96',
    tag: 'Tabletop',
    image: `${BASE}images/specimen-ceramic.jpg`,
    alt: 'Raw iron glaze stoneware pour-over carafe and cup',
  },
  {
    id: 'desk',
    code: 'PG-11',
    year: '2026',
    title: 'Machined 65% Frame',
    subtitle: 'Bead-blasted silver · Unmarked PBT',
    price: '$265',
    tag: 'Desk Tools',
    image: `${BASE}images/specimen-desk.jpg`,
    alt: 'Bead-blasted silver machined mechanical keyboard with laid rag notebook',
  },
] as const;

const SAAS_MODULES = [
  {
    code: 'PQ',
    name: 'Proof Queue',
    desc: 'Route print proofs, spec sheets, and client sign-offs through one calm queue.',
    price: '$29 / mo',
  },
  {
    code: 'CI',
    name: 'Crate Index',
    desc: 'Track batch serials, packing weights, and warehouse bin locations across sites.',
    price: '$45 / mo',
  },
  {
    code: 'RD',
    name: 'Reconcile Desk',
    desc: 'Match bank payouts, Tamar Pay settlements, and open vendor invoices automatically.',
    price: '$59 / mo',
  },
] as const;

function copyTextFallback(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function FullScaleBlockPreview({ variant }: { variant: BlockVariant }) {
  switch (variant.id) {
    // 1. Heroes & Headers
    case 'heroes:editorial-split':
      return (
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[2fr_3fr]">
          <div className="flex flex-col items-start gap-4">
            <span className="pv-badge pv-mono text-[11px]">Penwith Goods · Autumn 2026</span>
            <h2 className="pv-heading text-[32px] font-semibold leading-[1.06] sm:text-[38px]">
              Quiet tools for deliberate desks.
            </h2>
            <p className="pv-muted-text max-w-sm text-[14.5px] leading-relaxed">
              Small-batch lighting, raw stoneware, and archival laid paper shipped weekly from EU and US warehouses.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="pv-btn-primary">Browse catalog</span>
              <span className="pv-btn-secondary">Read monograph</span>
            </div>
          </div>
          <div className="pv-block-media aspect-[4/3] overflow-hidden">
            <img
              src={SPECIMEN_PRODUCTS[0].image}
              alt={SPECIMEN_PRODUCTS[0].alt}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      );

    case 'heroes:centered-monograph':
      return (
        <div className="flex flex-col items-center gap-5 py-2 text-center">
          <div className="space-y-2">
            <div className="pv-muted-text pv-mono text-[11px] font-medium uppercase tracking-[0.08em]">
              Monograph No. 04 · October 2026
            </div>
            <h2 className="pv-heading text-[30px] font-semibold leading-[1.1] sm:text-[36px]">
              Iron Glaze &amp; Cotton Rag
            </h2>
            <p className="pv-muted-text mx-auto max-w-md text-[14px] leading-relaxed">
              Notes on matte reflectance, ceramic kiln shrinkage, and small-run tableware built for afternoon light.
            </p>
          </div>
          <div className="pv-block-media aspect-[4/5] w-full max-w-[240px] overflow-hidden p-2.5">
            <img
              src={SPECIMEN_PRODUCTS[1].image}
              alt={SPECIMEN_PRODUCTS[1].alt}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center divide-x divide-[var(--pv-border)] text-[13px]">
            <span className="px-4 py-1.5 font-medium">Inspect edition</span>
            <span className="pv-muted-text px-4 py-1.5 font-medium">Reserve batch</span>
          </div>
        </div>
      );

    case 'heroes:poster-band':
      return (
        <div className="overflow-hidden rounded-[var(--pv-card-radius)] border border-[var(--pv-border)]">
          <div
            className="flex flex-col gap-6 px-6 py-10 sm:px-9 sm:py-12"
            style={{
              backgroundColor: 'var(--pv-accent)',
              color: 'var(--pv-accent-fg)',
            }}
          >
            <div className="flex flex-col gap-2">
              <span className="pv-mono text-[11.5px] font-medium uppercase tracking-[0.06em] opacity-85">
                Penwith Goods · Index Release
              </span>
              <h2 className="pv-heading max-w-2xl text-[30px] font-semibold leading-[1.06] sm:text-[40px]">
                Autumn Edition &amp; Small-Batch Objects
              </h2>
            </div>
            <div
              className="inline-flex w-fit flex-wrap items-center gap-1.5 p-1 text-[12.5px] font-medium"
              style={{
                borderRadius: 'var(--pv-badge-radius)',
                backgroundColor: 'color-mix(in oklab, var(--pv-accent-fg) 14%, transparent)',
              }}
            >
              <span
                className="px-3 py-1"
                style={{
                  borderRadius: 'var(--pv-badge-radius)',
                  backgroundColor: 'var(--pv-accent-fg)',
                  color: 'var(--pv-accent)',
                }}
              >
                All editions
              </span>
              <span className="px-3 py-1 opacity-90">Lighting</span>
              <span className="px-3 py-1 opacity-90">Tabletop</span>
              <span className="px-3 py-1 opacity-90">Stationery</span>
            </div>
          </div>
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 text-[12px] sm:px-9"
            style={{
              backgroundColor: 'var(--pv-text)',
              color: 'var(--pv-bg)',
            }}
          >
            <span className="font-medium">Ships across EU and US warehouses</span>
            <span className="pv-mono opacity-85">Settled via Tamar Pay</span>
          </div>
        </div>
      );

    case 'heroes:utility-header':
      return (
        <div className="pv-card pv-card-compact flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="pv-brand-mark inline-flex h-7 w-7 shrink-0 items-center justify-center text-[11.5px] font-semibold">
                P
              </span>
              <h2 className="pv-heading truncate text-[20px] font-semibold leading-none">
                Penwith Desk
              </h2>
            </div>
            <div className="pv-muted-text pv-mono mt-2 flex flex-wrap items-center gap-2 text-[11.5px]">
              <span>12 open orders</span>
              <span aria-hidden="true">·</span>
              <span>Tamar Pay synced</span>
              <span aria-hidden="true">·</span>
              <span>Batch v2.6</span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="pv-btn-secondary">Export ledger</span>
            <span className="pv-btn-primary">
              <Plus className="h-3.5 w-3.5" />
              <span>New order</span>
            </span>
          </div>
        </div>
      );

    // 2. Product & Catalog Cards
    case 'product-card:editorial-portrait':
      return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {SPECIMEN_PRODUCTS.map((item) => (
            <div key={item.id} className="flex flex-col gap-3">
              <div className="pv-block-media aspect-[4/3] overflow-hidden">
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
          {SAAS_MODULES.map((mod) => (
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

    case 'product-card:alabaster-tile':
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SPECIMEN_PRODUCTS.map((item) => (
            <article key={item.id} className="flex flex-col gap-3">
              <div
                className="relative flex aspect-[4/5] items-center justify-center px-9 pb-7 pt-10"
                style={{
                  backgroundColor: 'var(--pv-muted)',
                  borderRadius: 'var(--pv-card-radius)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="pv-vertical-tag"
                >
                  {item.tag}
                </span>
                <button
                  type="button"
                  aria-label={`Quick add ${item.title}`}
                  className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center border border-[var(--pv-border)] bg-[var(--pv-surface)] text-[var(--pv-text)] cursor-pointer"
                  style={{ borderRadius: 'var(--pv-badge-radius)' }}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <div className="aspect-square w-full overflow-hidden border border-[var(--pv-border)] bg-[var(--pv-surface)]">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2 px-0.5 text-[13.5px]">
                <span className="truncate font-medium">{item.title}</span>
                <span className="pv-mono shrink-0 text-[13px] font-medium">{item.price}</span>
              </div>
            </article>
          ))}
        </div>
      );

    case 'product-card:swiss-index':
      return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {SPECIMEN_PRODUCTS.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-4 border-t border-[var(--pv-text)] pt-3 pb-2"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="pv-mono font-medium">{item.code}</span>
                <span className="pv-muted-text pv-mono">{item.year}</span>
              </div>
              <div className="flex aspect-[4/3] items-center justify-center border border-[var(--pv-border)] bg-[var(--pv-surface)] p-5">
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] font-medium">{item.title}</span>
                  <span className="pv-mono shrink-0 text-[13px] font-medium">{item.price}</span>
                </div>
                <div className="pv-muted-text text-[12px]">{item.subtitle}</div>
              </div>
            </article>
          ))}
        </div>
      );

    // 3. Dashboard KPIs & Feeds
    case 'kpi-activity:minimal-kpi':
      return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { label: 'Quarterly Volume', value: '$76,900', delta: '+14.2% vs last qtr' },
            { label: 'Active Accounts', value: '142', delta: '+9 this month' },
            { label: 'Fulfillment Time', value: '1.6d', delta: 'median · Tamar Pay' },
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
              <span className="pv-muted-text font-medium">Batch Allocation</span>
              <span className="pv-mono font-medium">74.4%</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="pv-heading pv-mono text-[28px] font-semibold">148</span>
              <span className="pv-muted-text text-[13px]">of 200 units</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={74}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Batch allocation progress"
              className="flex items-center gap-[3px]"
            >
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} data-filled={i < 18} className="pv-tick h-3.5 flex-1 rounded-[1.5px]" />
              ))}
            </div>
          </div>

          <div className="pv-card space-y-3">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="pv-muted-text font-medium">Paper Stock Reserve</span>
              <span className="pv-mono font-medium">41.2%</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="pv-heading pv-mono text-[28px] font-semibold">82.4 kg</span>
              <span className="pv-muted-text text-[13px]">of 200 kg</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={41}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Paper stock reserve progress"
              className="flex items-center gap-[3px]"
            >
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
            <span className="text-[13.5px] font-medium">Recent Ledger Activity</span>
            <span className="pv-muted-text text-[12px]">Today</span>
          </div>
          <ul className="divide-y divide-[var(--pv-border)] text-[13px]">
            {[
              { tone: 'pv-success-dot', title: 'Invoice #1048 paid by Bremner Paper', meta: '$24,600 · Tamar Pay', time: '2m ago' },
              { tone: 'pv-warning-dot', title: 'Haldor Freight awaiting customs manifest', meta: 'Due Fri · Crate Index', time: '1h ago' },
              { tone: 'pv-success-dot', title: 'Dalrymple Press proof approved', meta: '$11,400 · Nadia Okafor', time: '3h ago' },
            ].map((ev) => (
              <li key={ev.title} className="flex items-start justify-between gap-4 py-3 first:pt-1 last:pb-0">
                <div className="flex items-start gap-2.5">
                  <span className={`${ev.tone} mt-1.5 h-2 w-2 shrink-0 rounded-full`} />
                  <div>
                    <div className="font-medium">{ev.title}</div>
                    <div className="pv-muted-text text-[12px]">{ev.meta}</div>
                  </div>
                </div>
                <time className="pv-muted-text pv-mono shrink-0 text-[11.5px]">{ev.time}</time>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'kpi-activity:bento-summary':
      return (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-[2fr_1fr]">
          <div className="pv-card flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="pv-muted-text text-[12px] font-medium">Settled Volume · 30 days</div>
                <div className="pv-heading pv-mono mt-1.5 text-[34px] font-semibold leading-none sm:text-[38px]">
                  $76,900
                </div>
              </div>
              <span className="pv-badge pv-badge-success pv-mono text-[11.5px]">+14.2% vs prior</span>
            </div>
            <div className="space-y-2">
              <div className="flex h-16 items-end gap-2" aria-hidden="true">
                {[34, 48, 42, 61, 56, 78, 96].map((pct, idx) => (
                  <span
                    key={idx}
                    className="flex-1 rounded-[2px]"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: idx === 6 ? 'var(--pv-accent)' : 'var(--pv-border)',
                    }}
                  />
                ))}
              </div>
              <div className="pv-muted-text pv-mono flex items-center justify-between text-[11px]">
                <span>Sep 28</span>
                <span>Tamar Pay · 5 trade accounts</span>
                <span>Oct 27</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-1">
            <div className="pv-card flex flex-col justify-between gap-2">
              <div className="pv-muted-text text-[12px] font-medium">Open Invoices</div>
              <div className="pv-heading pv-mono text-[26px] font-semibold leading-none">18</div>
              <div className="pv-muted-text pv-mono text-[11.5px]">Ostenberg Mill due Thu</div>
            </div>
            <div className="pv-card flex flex-col justify-between gap-2">
              <div className="pv-muted-text text-[12px] font-medium">Median Fulfillment</div>
              <div className="pv-heading pv-mono text-[26px] font-semibold leading-none">1.6 days</div>
              <div className="pv-success-text pv-mono text-[11.5px]">-0.4d vs last month</div>
            </div>
          </div>
        </div>
      );

    // 4. Search Bars & Filters
    case 'search-toolbar:command-search':
      return (
        <div className="mx-auto max-w-[640px]">
          <div className="pv-input flex items-center justify-between gap-3 text-[13.5px]">
            <span className="pv-muted-text flex items-center gap-2.5">
              <Search className="h-4 w-4" />
              <span>Search editions, orders, accounts, or jump to settings…</span>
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
            <span className="pv-muted-text px-3 py-1">Paused</span>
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
            <span className="pv-muted-text">Filter orders…</span>
          </div>
          <span className="pv-badge">
            <span>Status: Paid</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-badge">
            <span>Warehouse: EU</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-badge">
            <span>Account: Trade</span>
            <X className="h-3 w-3 opacity-70" />
          </span>
          <span className="pv-muted-text ml-1 text-[12px] underline">Clear all</span>
        </div>
      );

    // 5. Button Systems
    case 'buttons:solid-outline':
      return (
        <div className="flex flex-wrap items-center gap-3">
          <span className="pv-btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Publish edition</span>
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
          <span className="pv-btn-danger">Archive batch</span>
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

    // 6. Headers & Footers
    case 'headers-footers:minimal-header':
      return (
        <div className="pv-card pv-card-compact flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
                P
              </span>
              <span className="text-[14px] font-semibold">Penwith</span>
            </div>
            <div className="flex items-center gap-5 text-[13px]">
              <span className="font-medium">Catalog</span>
              <span className="pv-muted-text">Orders</span>
              <span className="pv-muted-text">Essays</span>
              <span className="pv-muted-text">Trade</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="pv-btn-ghost">Sign in</span>
            <span className="pv-btn-primary">Open ledger</span>
          </div>
        </div>
      );

    case 'headers-footers:editorial-footer':
      return (
        <div className="pv-divider-top grid grid-cols-2 gap-8 pt-6 text-[13px] sm:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px] font-semibold">
                P
              </span>
              <span className="font-semibold">Penwith Goods</span>
            </div>
            <p className="pv-muted-text mt-2 text-[12px] leading-relaxed">
              Quiet tools, archival paper, and small-batch desk objects.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="text-[12px] font-medium">Catalog</div>
            <div className="pv-muted-text text-[12.5px]">Lighting</div>
            <div className="pv-muted-text text-[12.5px]">Tabletop</div>
            <div className="pv-muted-text text-[12.5px]">Stationery</div>
          </div>
          <div className="space-y-1.5">
            <div className="text-[12px] font-medium">Journal</div>
            <div className="pv-muted-text text-[12.5px]">Materials</div>
            <div className="pv-muted-text text-[12.5px]">Interfaces</div>
            <div className="pv-muted-text text-[12.5px]">Craft notes</div>
          </div>
          <div className="space-y-1.5">
            <div className="text-[12px] font-medium">Trade</div>
            <div className="pv-muted-text text-[12.5px]">Stockists</div>
            <div className="pv-muted-text text-[12.5px]">Tamar Pay</div>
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
              <span>Synced · Penwith v2.6</span>
            </span>
            <span className="pv-muted-text">Tamar Pay ready · 1.6d median</span>
          </div>
          <span className="pv-muted-text">Ctrl+K Commands · Alt+D Theme</span>
        </div>
      );

    // 7. Pricing & Plan Cards
    case 'pricing:flat-two-col':
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="pv-card flex flex-col justify-between gap-5">
            <div>
              <div className="text-[15px] font-medium">Solo Studio</div>
              <div className="pv-heading pv-mono mt-2 text-[32px] font-semibold">$0</div>
              <p className="pv-muted-text mt-1 text-[12.5px]">For independent makers managing small runs.</p>
              <ul className="mt-4 space-y-2 text-[12.5px]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Proof Queue up to 10 specs</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Standard Tamar Pay receipts</li>
              </ul>
            </div>
            <span className="pv-btn-secondary w-full justify-center">Start free</span>
          </div>
          <div className="pv-card flex flex-col justify-between gap-5">
            <div>
              <div className="text-[15px] font-medium">Trade Desk</div>
              <div className="pv-heading pv-mono mt-2 text-[32px] font-semibold">
                $24<span className="pv-muted-text text-[13px] font-normal"> / mo</span>
              </div>
              <p className="pv-muted-text mt-1 text-[12.5px]">For teams fulfilling wholesale and studio orders.</p>
              <ul className="mt-4 space-y-2 text-[12.5px]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Unlimited Crate Index bins</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5" /> Automated Reconcile Desk</li>
              </ul>
            </div>
            <span className="pv-btn-primary w-full justify-center">Upgrade to Trade Desk</span>
          </div>
        </div>
      );

    case 'pricing:featured-ink':
      return (
        <div className="mx-auto max-w-[400px]">
          <div className="pv-block-featured space-y-4 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">Workshop Plan</span>
              <span className="pv-badge">Recommended</span>
            </div>
            <div className="pv-heading pv-mono text-[32px] font-semibold">
              $49<span className="pv-muted-text text-[13px] font-normal"> / month</span>
            </div>
            <p className="pv-muted-text text-[13px] leading-relaxed">
              Full access to Proof Queue, Crate Index, and Reconcile Desk across EU and US warehouses.
            </p>
            <span className="pv-btn-primary w-full justify-center">Choose Workshop Plan</span>
          </div>
        </div>
      );

    case 'pricing:horizontal-plans':
      return (
        <div className="pv-divider-top divide-y divide-[var(--pv-border)]">
          {SAAS_MODULES.map((row) => (
            <div key={row.name} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <div className="text-[14px] font-medium">{row.name}</div>
                <div className="pv-muted-text text-[12.5px]">{row.desc}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="pv-mono text-[15px] font-semibold">{row.price}</span>
                <span className="pv-btn-secondary">Estimate</span>
              </div>
            </div>
          ))}
        </div>
      );

    case 'pricing:studio-retainer':
      return (
        <div className="pv-card grid grid-cols-1 gap-6 md:grid-cols-[3fr_2fr]">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="pv-badge pv-mono text-[11px]">Quarterly Retainer</span>
              <h3 className="pv-heading text-[22px] font-semibold leading-tight">
                Penwith Studio Supply Allocation
              </h3>
              <p className="pv-muted-text max-w-md text-[13.5px] leading-relaxed">
                Reserved seasonal stock of archival notebooks, turned lighting, and tabletop stoneware for architecture and design practices.
              </p>
            </div>
            <ul className="grid grid-cols-1 gap-2 text-[13px] sm:grid-cols-2">
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 shrink-0" /> 120 gsm laid rag refills</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 shrink-0" /> Dedicated Crate Index bin</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 shrink-0" /> Priority Proof Queue slots</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 shrink-0" /> Net-30 Tamar Pay invoice</li>
            </ul>
          </div>
          <div className="flex flex-col justify-between gap-5 border-t border-[var(--pv-border)] pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
            <div>
              <div className="pv-muted-text text-[12px] font-medium">Fixed scope rate</div>
              <div className="pv-heading pv-mono mt-1.5 text-[34px] font-semibold leading-none">
                $1,850<span className="pv-muted-text text-[13px] font-normal"> / quarter</span>
              </div>
              <p className="pv-muted-text mt-2 text-[12px] leading-relaxed">
                Invoiced quarterly via Tamar Pay. Dispatches during week 1 of each cycle.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="pv-btn-primary w-full justify-center">Schedule retainer</span>
              <span className="pv-muted-text text-center text-[11.5px]">
                Contact Nadia Okafor · Trade lead
              </span>
            </div>
          </div>
        </div>
      );

    // 8. Forms, Auth & Empty States
    case 'forms-states:stacked-form':
      return (
        <div className="pv-card mx-auto max-w-[520px] space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-[12.5px] font-medium">Workspace name</div>
              <div className="pv-input flex items-center text-[13px]">penwith-goods</div>
            </div>
            <div>
              <div className="mb-1.5 text-[12.5px] font-medium">Primary warehouse</div>
              <div className="pv-input flex items-center text-[13px]">EU North · Crate A</div>
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-[12.5px] font-medium">Tamar Pay webhook</div>
            <div className="pv-input pv-input-error flex items-center text-[13px]">
              http://insecure.local/hook
            </div>
            <div className="pv-danger-text mt-1 text-[11.5px]">
              Endpoint must use HTTPS before enabling automatic settlement sync.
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
              P
            </span>
            <div className="pv-heading mt-3 text-[20px] font-semibold">Sign in to Penwith</div>
            <p className="pv-muted-text mt-1 text-[12.5px]">
              Access your order ledger, proof queue, and warehouse manifests.
            </p>
          </div>
          <span className="pv-btn-primary w-full justify-center">Continue with Passkey</span>
          <div className="pv-muted-text text-center text-[11.5px]">
            Trade account access · Tamar Pay verified
          </div>
        </div>
      );

    case 'forms-states:empty-state':
      return (
        <div className="pv-block-empty flex flex-col items-start gap-3 p-7">
          <div className="text-[15px] font-medium">No freight manifests linked yet</div>
          <p className="pv-muted-text max-w-md text-[13px] leading-relaxed">
            Upload a carrier manifest to assign Crate Index bin codes and track customs status across warehouses.
          </p>
          <span className="pv-btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Add manifest</span>
          </span>
        </div>
      );

    // 9. Alerts, Banners & Overlays
    case 'overlays-feedback:inline-alert':
      return (
        <div className="pv-block-alert flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]">
          <div>
            <div className="font-medium">Ostenberg Mill invoice due Friday</div>
            <div className="pv-muted-text mt-0.5 text-[12px]">
              Confirm packing weights before scheduling Tamar Pay settlement.
            </div>
          </div>
          <span className="pv-btn-secondary">Review invoice</span>
        </div>
      );

    case 'overlays-feedback:top-banner':
      return (
        <div className="pv-block-status-bar flex flex-wrap items-center justify-between gap-3 px-4 py-2 text-[12.5px]">
          <span>Penwith Goods Autumn Edition now ships across EU and US warehouses.</span>
          <span className="font-medium underline">View dispatch notes →</span>
        </div>
      );

    case 'overlays-feedback:modal-toast':
      return (
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="pv-overlay-surface w-full max-w-[380px] p-5">
            <div className="pv-heading text-[16px] font-semibold">Archive Dalrymple Press batch?</div>
            <p className="pv-muted-text mt-1.5 text-[13px] leading-relaxed">
              Open crate manifests remain readable in the audit ledger after archiving.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <span className="pv-btn-secondary">Cancel</span>
              <span className="pv-btn-danger">Archive batch</span>
            </div>
          </div>

          <div className="pv-overlay-surface flex items-center gap-2.5 px-3.5 py-2.5 text-[13px]">
            <Check className="pv-success-text h-3.5 w-3.5" />
            <span>Changes saved to Penwith Goods.</span>
          </div>
        </div>
      );

    // 10. Navigation Tabs & Breadcrumbs
    case 'nav-patterns:underline-tabs':
      return (
        <div className="pv-divider-bottom flex items-center gap-6 text-[13.5px]">
          <span className="pv-block-tab-active pb-2.5 font-medium">Overview</span>
          <span className="pv-muted-text pb-2.5">Orders</span>
          <span className="pv-muted-text pb-2.5">Manifests</span>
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
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="pv-muted-text">Penwith</span>
          <span className="pv-muted-text" aria-hidden="true">/</span>
          <span className="pv-muted-text">Ledgers</span>
          <span className="pv-muted-text" aria-hidden="true">/</span>
          <span className="font-medium" aria-current="page">Invoice #1048</span>
        </nav>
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
  const [copiedSpec, setCopiedSpec] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const selectedSet = useMemo(() => new Set(selectedBlocks), [selectedBlocks]);
  const selectedCategories = useMemo(() => {
    const set = new Set<BlockCategoryId>();
    for (const v of BLOCK_VARIANTS) {
      if (selectedSet.has(v.id)) set.add(v.category);
    }
    return set;
  }, [selectedSet]);

  const currentIndex = useMemo(() => {
    const idx = BLOCK_VARIANTS.findIndex((b) => b.id === activeBlockId);
    return idx >= 0 ? idx : 0;
  }, [activeBlockId]);

  const variant = getBlockVariant(activeBlockId) ?? BLOCK_VARIANTS[0];
  const catLabel = getBlockCategory(variant.category)?.shortLabel ?? variant.category;
  const exclusive = isSingleActiveSlot(variant.category);
  const added = selectedSet.has(variant.id);
  const atCap = selectedBlocks.length >= MAX_SELECTED_BLOCKS;
  const replacesExisting = exclusive && !added && selectedCategories.has(variant.category);
  const disabled = !added && atCap && !replacesExisting;

  const siblings = useMemo(
    () => BLOCK_VARIANTS.filter((b) => b.category === variant.category),
    [variant.category]
  );

  const activeColors = config.colors[config.previewMode];
  const cardPreset = getCardPreset(config.card);
  const controlPreset = getControlPreset(config.control);

  useEffect(() => {
    setCopiedSpec(false);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [variant.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyTailwind = async () => {
    let ok = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(variant.tailwindSpec);
        ok = true;
      } catch {
        ok = copyTextFallback(variant.tailwindSpec);
      }
    } else {
      ok = copyTextFallback(variant.tailwindSpec);
    }

    if (ok) {
      setCopiedSpec(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSpec(false);
        copyTimerRef.current = null;
      }, 1800);
    }
  };

  const goPrev = () => {
    const prevIdx = (currentIndex - 1 + BLOCK_VARIANTS.length) % BLOCK_VARIANTS.length;
    onSelectBlock(BLOCK_VARIANTS[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (currentIndex + 1) % BLOCK_VARIANTS.length;
    onSelectBlock(BLOCK_VARIANTS[nextIdx].id);
  };

  const siblingGridCols =
    siblings.length >= 5
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
      : siblings.length === 4
        ? 'grid-cols-2 sm:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-3';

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
                {exclusive && (
                  <span className="rounded bg-[#f2f2f0] px-1.5 py-0.5 text-[10px] font-medium leading-none text-[#52525b]">
                    1 active slot
                  </span>
                )}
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

              {/* Primary Add / Active / In Spec Button */}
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
                    <span>{exclusive ? 'Active' : 'In Spec'}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>{replacesExisting ? 'Set Active' : 'Add to Site'}</span>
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

          {/* Sibling Variants Comparison Strip */}
          {siblings.length > 1 && (
            <div
              aria-label={`${catLabel} variants`}
              className="border-t border-[#efefec] bg-white px-3.5 py-3 sm:px-5"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#52525b]">
                  Compare {catLabel} ({siblings.length} designs)
                </span>
                {exclusive && (
                  <span className="text-[11px] text-[#6e6e73]">
                    Select one active design for your site preview
                  </span>
                )}
              </div>
              <div className={`grid gap-2 ${siblingGridCols}`}>
                {siblings.map((sib) => {
                  const isCurrent = sib.id === variant.id;
                  const isInSpec = selectedSet.has(sib.id);
                  return (
                    <button
                      key={sib.id}
                      type="button"
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => onSelectBlock(sib.id)}
                      className={`pressable flex min-w-0 flex-col gap-1.5 rounded-lg border p-1.5 text-left cursor-pointer ${
                        isCurrent
                          ? 'border-[#18181b] bg-[#f5f5f4]'
                          : 'border-[#eaeae7] bg-white hover:border-[#cfcfc9] hover:bg-[#fafaf9]'
                      }`}
                    >
                      <BlockThumbnail
                        variantId={sib.id}
                        colors={activeColors}
                        cardRadiusPx={cardPreset.radiusPx}
                        buttonRadiusPx={controlPreset.buttonRadiusPx}
                        compact
                      />
                      <div className="flex min-w-0 items-center justify-between gap-1 px-0.5">
                        <span className="truncate text-[11px] font-medium text-[#18181b]">
                          {sib.name}
                        </span>
                        {isInSpec && (
                          <span
                            title={exclusive ? 'Active in site preview' : 'In Spec Bag'}
                            className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#18181b] text-white"
                          >
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Compact Compiled Spec Metadata Footer */}
          <div className="grid grid-cols-1 gap-3 border-t border-[#efefec] bg-[#fafaf9] px-3.5 py-3 text-[12px] sm:grid-cols-[3fr_2fr] sm:px-5">
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#6e6e73]">Tailwind v4 spec</span>
                <button
                  type="button"
                  data-testid="copy-tailwind-btn"
                  onClick={handleCopyTailwind}
                  className="pressable inline-flex h-6 items-center gap-1 rounded-md border border-[#e5e5e2] bg-white px-2 text-[11px] font-medium text-[#18181b] hover:border-[#18181b] cursor-pointer"
                >
                  {copiedSpec ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-[#6e6e73]" />
                      <span>Copy Tailwind</span>
                    </>
                  )}
                </button>
              </div>
              <code className="font-code mt-1.5 block break-words text-[11px] leading-relaxed text-[#27272a]">
                {variant.tailwindSpec}
              </code>
            </div>
            <div className="min-w-0 border-t border-[#efefec] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <div className="text-[11px] font-medium text-[#6e6e73]">Accessibility rule</div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#45454b]">
                {variant.accessibilityNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
