import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, ShoppingBag, X } from 'lucide-react';
import { sanitizeSelectedBlocks } from '../../core/schema';
import type { PageTemplateId } from '../../presets';

export type PreviewArchetype = PageTemplateId;

type ProductCardVariant =
  | 'editorial-portrait'
  | 'saas-catalog'
  | 'horizontal-row'
  | 'alabaster-tile'
  | 'swiss-index';

type StoreCategory =
  | 'All'
  | 'Lighting'
  | 'Tabletop'
  | 'Desk Tools'
  | 'Stationery'
  | 'Instruments'
  | 'Digital';

interface StorefrontItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  price: string;
  priceValue: number;
  category: Exclude<StoreCategory, 'All'>;
  maker: string;
  year: string;
  tag: string;
  image?: string;
  alt?: string;
  swatch?: 'fieldbook' | 'ruler' | 'type-set';
}

interface StorefrontPreviewProps {
  selectedBlocks: string[];
  selectedSet: Set<string>;
  isMobileFrame: boolean;
  fontName: string;
  densityName: string;
  bagItems: Array<{ id: string; title: string; priceValue: number }>;
  onAddBagItem: (item: { id: string; title: string; priceValue: number }) => void;
  onClearBag: () => void;
  onSelectCardVariant: (variantId: ProductCardVariant) => void;
  onShowToast: (msg: string) => void;
  onInspectComponent: () => void;
  onSwitchArchetype: (next: PreviewArchetype) => void;
}

const BASE = import.meta.env.BASE_URL;

const CATEGORIES: ReadonlyArray<StoreCategory> = [
  'All',
  'Lighting',
  'Tabletop',
  'Desk Tools',
  'Stationery',
  'Instruments',
  'Digital',
];

const CARD_VARIANTS: ReadonlyArray<{ id: ProductCardVariant; label: string }> = [
  { id: 'editorial-portrait', label: 'Portrait' },
  { id: 'saas-catalog', label: 'Modular' },
  { id: 'horizontal-row', label: 'Row' },
  { id: 'alabaster-tile', label: 'Tinted Tile' },
  { id: 'swiss-index', label: 'Index' },
];

const STOREFRONT_ITEMS: ReadonlyArray<StorefrontItem> = [
  {
    id: 'task-lamp',
    code: 'PG-01',
    title: 'Task Lamp No. 4',
    subtitle: 'Turned aluminum · 2700K dimmable LED',
    price: '$190',
    priceValue: 190,
    category: 'Lighting',
    maker: 'Penwith Lighting',
    year: '2024',
    tag: 'New',
    image: `${BASE}images/specimen-lamp.jpg`,
    alt: 'Turned aluminum architectural task lamp on stone surface',
  },
  {
    id: 'pour-over',
    code: 'PG-02',
    title: 'Stoneware Pour-Over',
    subtitle: 'Raw iron glaze · 600 ml carafe',
    price: '$96',
    priceValue: 96,
    category: 'Tabletop',
    maker: 'Maltby Kilns',
    year: '2025',
    tag: 'Batch',
    image: `${BASE}images/specimen-ceramic.jpg`,
    alt: 'Raw iron glazed stoneware pour-over carafe and cup',
  },
  {
    id: 'machined-frame',
    code: 'PG-03',
    title: 'Machined 65% Frame',
    subtitle: 'Bead-blasted silver · Unmarked PBT',
    price: '$265',
    priceValue: 265,
    category: 'Desk Tools',
    maker: 'Penwith Works',
    year: '2026',
    tag: 'Edition',
    image: `${BASE}images/specimen-desk.jpg`,
    alt: 'Bead-blasted silver aluminum keyboard frame and cloth notebook on ash desk',
  },
  {
    id: 'fieldbook',
    code: 'PG-04',
    title: 'Saddle-Stitch Fieldbook',
    subtitle: '120 gsm laid rag · 96 numbered pages',
    price: '$28',
    priceValue: 28,
    category: 'Stationery',
    maker: 'Bremner Paper',
    year: '2025',
    tag: 'Archive',
    swatch: 'fieldbook',
  },
  {
    id: 'scale-ruler',
    code: 'PG-05',
    title: 'Brass Scale Ruler',
    subtitle: '150 mm solid C360 · Metric & pica',
    price: '$64',
    priceValue: 64,
    category: 'Instruments',
    maker: 'Penwith Works',
    year: '2026',
    tag: 'New',
    swatch: 'ruler',
  },
  {
    id: 'specimen-type',
    code: 'PG-06',
    title: 'Specimen Type Set',
    subtitle: 'Digital OTF/WOFF2 · 3 optical weights',
    price: '$42',
    priceValue: 42,
    category: 'Digital',
    maker: 'Dalrymple Press',
    year: '2026',
    tag: 'Digital',
    swatch: 'type-set',
  },
];

const WORKSPACE_MODULES = [
  {
    code: 'PQ',
    name: 'Proof Queue',
    description: 'Route print proofs, spec sheets, and client sign-offs through one calm queue.',
    price: '$29/mo',
  },
  {
    code: 'CI',
    name: 'Crate Index',
    description: 'Track batch serials, packing weights, and warehouse bin locations across sites.',
    price: '$45/mo',
  },
  {
    code: 'RD',
    name: 'Reconcile Desk',
    description: 'Match bank payouts, Tamar Pay settlements, and open vendor invoices automatically.',
    price: '$59/mo',
  },
] as const;

function resolveActiveHero(blocks: string[]): string {
  return blocks.find((id) => id.startsWith('heroes:')) ?? 'heroes:editorial-split';
}

function resolveActiveCardVariant(blocks: string[]): ProductCardVariant {
  const match = blocks.find((id) => id.startsWith('product-card:'));
  if (!match) return 'editorial-portrait';
  const suffix = match.replace('product-card:', '') as ProductCardVariant;
  return CARD_VARIANTS.some((v) => v.id === suffix) ? suffix : 'editorial-portrait';
}

function ObjectMedia({ item }: { item: StorefrontItem }) {
  if (item.image) {
    return (
      <img
        src={item.image}
        alt={item.alt ?? item.title}
        className="h-full w-full object-cover"
      />
    );
  }

  if (item.swatch === 'fieldbook') {
    return (
      <div className="pv-swatch-frame pv-swatch-paper">
        <div className="flex items-center justify-between">
          <span className="pv-eyebrow">Bremner</span>
          <span className="pv-mono pv-muted-text text-[11px]">96 pp.</span>
        </div>
        <div>
          <div className="pv-heading text-[22px] font-semibold leading-tight">
            Laid Rag
            <br />
            Fieldbook
          </div>
          <div className="pv-mono pv-muted-text mt-1 text-[11px]">120 gsm · A5</div>
        </div>
      </div>
    );
  }

  if (item.swatch === 'ruler') {
    return (
      <div className="pv-swatch-frame">
        <div className="flex items-center justify-between">
          <span className="pv-eyebrow">C360 Brass</span>
          <span className="pv-mono pv-muted-text text-[11px]">150 mm</span>
        </div>
        <div>
          <div className="pv-swatch-ruler-ticks" aria-hidden="true">
            {Array.from({ length: 19 }).map((_, idx) => (
              <span
                key={idx}
                className={`pv-swatch-tick ${
                  idx % 6 === 0
                    ? 'pv-swatch-tick-tall'
                    : idx % 3 === 0
                      ? 'pv-swatch-tick-mid'
                      : ''
                }`}
              />
            ))}
          </div>
          <div className="pv-mono pv-muted-text mt-1.5 flex justify-between text-[10.5px]">
            <span>0</span>
            <span>5</span>
            <span>10</span>
            <span>15 cm</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pv-swatch-frame">
      <div className="flex items-center justify-between">
        <span className="pv-eyebrow">Specimen</span>
        <span className="pv-mono pv-muted-text text-[11px]">OTF / WOFF2</span>
      </div>
      <div>
        <div className="pv-heading text-[48px] font-normal leading-none tracking-[-0.03em]">
          Aa
        </div>
        <div className="pv-mono pv-muted-text mt-2 text-[11px]">400 · 500 · 600</div>
      </div>
    </div>
  );
}

export function StorefrontPreview({
  selectedBlocks,
  selectedSet,
  isMobileFrame,
  fontName,
  densityName,
  bagItems,
  onAddBagItem,
  onClearBag,
  onSelectCardVariant,
  onShowToast,
  onInspectComponent,
  onSwitchArchetype,
}: StorefrontPreviewProps) {
  const cleanBlocks = useMemo(() => sanitizeSelectedBlocks(selectedBlocks), [selectedBlocks]);
  const specHero = resolveActiveHero(cleanBlocks);
  const specCard = resolveActiveCardVariant(cleanBlocks);

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<StoreCategory>('All');
  const [bagOpen, setBagOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [posterOrigin, setPosterOrigin] = useState<'Catalog' | 'Small Batch'>('Catalog');
  const [bagBurstId, setBagBurstId] = useState<number | null>(null);

  const prevBagCountRef = useRef(bagItems.length);
  const burstSeqRef = useRef(0);
  const burstTimerRef = useRef<number | null>(null);
  const burstRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (bagItems.length > prevBagCountRef.current) {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      if (burstRafRef.current) window.cancelAnimationFrame(burstRafRef.current);
      burstSeqRef.current += 1;
      const nextSeq = burstSeqRef.current;
      setBagBurstId(null);
      burstRafRef.current = window.requestAnimationFrame(() => {
        setBagBurstId(nextSeq);
        burstTimerRef.current = window.setTimeout(() => {
          setBagBurstId(null);
          burstTimerRef.current = null;
        }, 660);
      });
    }
    prevBagCountRef.current = bagItems.length;
  }, [bagItems.length]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      if (burstRafRef.current) window.cancelAnimationFrame(burstRafRef.current);
    };
  }, []);

  const activeCardVariant = specCard;

  const hasTopBanner = selectedSet.has('overlays-feedback:top-banner') && !bannerDismissed;
  const hasInlineAlert = selectedSet.has('overlays-feedback:inline-alert');
  const hasChipBar = selectedSet.has('search-toolbar:active-chip-bar');
  const hasEditorialFooter = selectedSet.has('headers-footers:editorial-footer');
  const hasStatusBar = selectedSet.has('headers-footers:app-status-bar');
  const hasPricingBlock = cleanBlocks.some((id) => id.startsWith('pricing:'));
  const hasRetainer = selectedSet.has('pricing:studio-retainer');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STOREFRONT_ITEMS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (posterOrigin === 'Small Batch' && item.tag !== 'Small Batch' && item.tag !== 'Edition') {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.maker.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, category, posterOrigin]);

  const bagTotal = useMemo(
    () => bagItems.reduce((sum, entry) => sum + entry.priceValue, 0),
    [bagItems]
  );

  const addToBag = (item: StorefrontItem) => {
    onAddBagItem({ id: item.id, title: item.title, priceValue: item.priceValue });
    onShowToast(`Added ${item.title} to bag.`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('All');
    setPosterOrigin('Catalog');
  };

  const gridColsClass = isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {hasTopBanner && (
        <div className="pv-block-status-bar flex flex-wrap items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-5 py-2 text-[12px]">
          <span>Penwith Goods Autumn Edition now ships across EU and US warehouses.</span>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => setBannerDismissed(true)}
            className="pv-muted-text inline-flex h-5 w-5 items-center justify-center rounded cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <header className="pv-topbar flex h-13 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-5">
          <div className="flex shrink-0 items-center gap-2">
            <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
              P
            </span>
            <span className="pv-heading text-[15px] font-semibold tracking-[-0.01em]">
              Penwith
            </span>
          </div>
          <nav
            aria-label="Storefront sections"
            className={`items-center gap-3 text-[12.5px] sm:gap-4 sm:text-[13px] ${
              isMobileFrame ? 'flex' : 'hidden sm:flex'
            }`}
          >
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium cursor-pointer"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => onSwitchArchetype('docs')}
              className="pv-muted-text cursor-pointer"
            >
              Journal
            </button>
            {!isMobileFrame && (
              <button
                type="button"
                onClick={() => onSwitchArchetype('overview')}
                className="pv-muted-text cursor-pointer"
              >
                Ops
              </button>
            )}
          </nav>
        </div>

        <div className="relative inline-flex shrink-0">
          <button
            type="button"
            data-has-items={bagItems.length > 0 ? 'true' : 'false'}
            aria-expanded={bagOpen}
            onClick={() => {
              if (bagItems.length === 0) {
                onShowToast('Your bag is empty. Add an object to test the cart flow.');
                return;
              }
              setBagOpen((v) => !v);
            }}
            className={`pv-bag-pill pressable ${bagBurstId !== null ? 'bag-pop' : ''}`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag</span>
            <span className="pv-mono">({bagItems.length})</span>
          </button>
          {bagBurstId !== null && (
            <span
              key={bagBurstId}
              aria-hidden="true"
              className="bag-float-up pv-mono pointer-events-none absolute top-0 right-1.5 rounded-full bg-[var(--pv-text)] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[var(--pv-bg)]"
            >
              +1
            </span>
          )}
        </div>
      </header>

      {bagOpen && bagItems.length > 0 && (
        <div className="pv-hairline-bottom bg-[var(--pv-muted)] px-4 py-3 text-[12.5px] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-medium">
                {bagItems.length} item{bagItems.length === 1 ? '' : 's'} reserved
              </span>
              <span className="pv-mono pv-muted-text">Total ${bagTotal}</span>
              <span className="pv-muted-text truncate">
                Latest: {bagItems[bagItems.length - 1]?.title}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearBag();
                  setBagOpen(false);
                  onShowToast('Bag cleared.');
                }}
                className="pv-btn-row"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  setBagOpen(false);
                  onShowToast(`Checkout initialized via Tamar Pay ($${bagTotal}).`);
                }}
                className="pv-btn-primary h-7 px-3 text-[12px]"
              >
                Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="pv-workspace pv-stack flex-1">
        {specHero === 'heroes:centered-monograph' ? (
          <section className="pv-hero-monograph">
            <span className="pv-eyebrow">Autumn Edition · No. 12</span>
            <h1 className="pv-heading max-w-[16ch] text-[32px] font-semibold leading-[1.06] sm:text-[42px]">
              Objects of Quiet Utility
            </h1>
            <p className="pv-muted-text max-w-[44ch] text-[14.5px] leading-relaxed">
              Quiet tools, archival paper, and small-batch desk objects finished for long daylight hours.
            </p>
            <div className="pv-monograph-plate">
              <img
                src={`${BASE}images/specimen-ceramic.jpg`}
                alt="Raw iron glazed stoneware pour-over carafe and cup"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="pv-pipe-links pt-1 text-[13px] font-medium">
              <button
                type="button"
                onClick={() => addToBag(STOREFRONT_ITEMS[1])}
                className="underline underline-offset-4 cursor-pointer"
              >
                Reserve
              </button>
              <span className="pv-pipe-sep" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onSwitchArchetype('docs')}
                className="pv-muted-text cursor-pointer"
              >
                Read notes
              </button>
            </div>
          </section>
        ) : specHero === 'heroes:poster-band' ? (
          <section className={`pv-hero-poster ${isMobileFrame ? 'pv-hero-poster-mobile' : ''}`}>
            <div className="pv-mono text-[11px] uppercase tracking-[0.08em] opacity-80">
              Penwith Goods · Seasonal Release
            </div>
            <h1 className="pv-heading mt-3 max-w-[18ch] text-[30px] font-semibold leading-[1.05] sm:text-[40px]">
              Field-tested tools for studio desks.
            </h1>
            <div className="pv-poster-sentence mt-5">
              <span>Showing</span>
              <label htmlFor="pv-poster-cat" className="sr-only">
                Filter by category
              </label>
              <select
                id="pv-poster-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as StoreCategory)}
                className="pv-poster-select"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <span>objects from</span>
              <label htmlFor="pv-poster-origin" className="sr-only">
                Filter by edition
              </label>
              <select
                id="pv-poster-origin"
                value={posterOrigin}
                onChange={(e) => setPosterOrigin(e.target.value as 'Catalog' | 'Small Batch')}
                className="pv-poster-select"
              >
                <option value="Catalog">Full catalog</option>
                <option value="Small Batch">Small batch</option>
              </select>
            </div>
          </section>
        ) : specHero === 'heroes:utility-header' ? (
          <section className="pv-hero-utility flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="pv-heading text-[24px] font-semibold leading-tight">
                Penwith Goods Catalog
              </h1>
              <div className="pv-muted-text pv-mono mt-1 flex flex-wrap items-center gap-2 text-[11.5px]">
                <span>{filteredItems.length} of {STOREFRONT_ITEMS.length} objects</span>
                <span aria-hidden="true">·</span>
                <span>Ships EU &amp; US</span>
                <span aria-hidden="true">·</span>
                <span>Tamar Pay</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={resetFilters} className="pv-btn-secondary pressable">
                Reset filters
              </button>
              <button
                type="button"
                onClick={onInspectComponent}
                className="pv-btn-primary pressable"
              >
                Inspect blocks
              </button>
            </div>
          </section>
        ) : (
          <section className={`pv-hero-split ${isMobileFrame ? '' : 'pv-hero-split-desktop'}`}>
            <div className="flex flex-col gap-4 pb-1">
              <span className="pv-eyebrow">Penwith Goods · Autumn Collection</span>
              <h1 className="pv-heading text-[30px] font-semibold leading-[1.06] sm:text-[38px]">
                Quiet tools for the working desk.
              </h1>
              <p className="pv-muted-text max-w-[40ch] text-[14.5px] leading-relaxed">
                Small-batch lighting, stoneware, archival paper, and machined instruments built without clutter.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => addToBag(STOREFRONT_ITEMS[0])}
                  className="pv-btn-primary pressable"
                >
                  Reserve Task Lamp
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchArchetype('docs')}
                  className="pv-btn-secondary pressable"
                >
                  Read journal
                </button>
              </div>
            </div>
            <div>
              <div className="pv-block-media aspect-[4/3] overflow-hidden">
                <img
                  src={`${BASE}images/specimen-lamp.jpg`}
                  alt="Turned aluminum architectural task lamp on stone surface"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="pv-muted-text pv-mono mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px]">
                <span>PG-01 · Task Lamp No. 4</span>
                <span>Turned aluminum · 2700K</span>
              </div>
            </div>
          </section>
        )}

        {hasInlineAlert && (
          <div className="pv-block-alert flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]">
            <div>
              <div className="font-medium">Dispatch cutoff for EU freight is Friday at 15:00</div>
              <div className="pv-muted-text text-[12px]">
                Orders confirmed via Tamar Pay ship from the Bristol or Rotterdam depot.
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSwitchArchetype('overview')}
              className="pv-btn-secondary"
            >
              View orders
            </button>
          </div>
        )}

        <section className="pv-hairline-top flex flex-col gap-3 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-[340px]">
              <label htmlFor="pv-store-search" className="sr-only">
                Search catalog objects
              </label>
              <Search className="pv-muted-text pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
              <input
                id="pv-store-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search objects or makers…"
                className="pv-input pv-input-search"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="pv-muted-text absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Preview product card design"
              className="pv-block-track inline-flex max-w-full flex-wrap items-center gap-0.5 p-0.5"
            >
              {CARD_VARIANTS.map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={activeCardVariant === variant.id}
                  data-active={activeCardVariant === variant.id ? 'true' : 'false'}
                  onClick={() => onSelectCardVariant(variant.id)}
                  className="pv-pill-subtle"
                >
                  {variant.label}
                </button>
              ))}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter catalog by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                data-active={category === cat ? 'true' : 'false'}
                onClick={() => setCategory(cat)}
                className="pv-pill-filter"
              >
                {cat}
              </button>
            ))}
          </div>

          {(hasChipBar || searchQuery || category !== 'All' || posterOrigin !== 'Catalog') && (
            <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
              {category !== 'All' && (
                <button
                  type="button"
                  aria-label={`Remove ${category} filter`}
                  onClick={() => setCategory('All')}
                  className="pv-badge cursor-pointer"
                >
                  <span>Category: {category}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {posterOrigin !== 'Catalog' && (
                <button
                  type="button"
                  aria-label="Remove Small Batch filter"
                  onClick={() => setPosterOrigin('Catalog')}
                  className="pv-badge cursor-pointer"
                >
                  <span>Edition: {posterOrigin}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {hasChipBar && (
                <>
                  <span className="pv-badge">Fulfillment: Express</span>
                  <span className="pv-badge">Rail: Tamar Pay</span>
                </>
              )}
              {(searchQuery || category !== 'All' || posterOrigin !== 'Catalog') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="pv-muted-text ml-1 underline underline-offset-2 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[14px] font-medium">
              Objects{' '}
              <span className="pv-mono pv-muted-text ml-1 text-[12px]">
                ({filteredItems.length})
              </span>
            </h2>
            <button
              type="button"
              onClick={onInspectComponent}
              className="pv-muted-text text-[12.5px] font-medium cursor-pointer"
            >
              Inspect {CARD_VARIANTS.find((v) => v.id === activeCardVariant)?.label} card →
            </button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="pv-block-empty flex flex-col items-start gap-3 p-8">
              <div className="text-[14px] font-medium">No matching objects</div>
              <p className="pv-muted-text text-[13px]">
                Try a different keyword or reset the active category filter.
              </p>
              <button type="button" onClick={resetFilters} className="pv-btn-secondary">
                Reset filters
              </button>
            </div>
          ) : activeCardVariant === 'horizontal-row' ? (
            <div className="pv-list-gap">
              {filteredItems.map((item) => (
                <article key={item.id} className="pv-card pv-card-compact pv-product-row">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="pv-row-thumb">
                      <ObjectMedia item={item} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-[14px] font-medium">{item.title}</h3>
                        <span className="pv-muted-text pv-mono hidden sm:inline text-[11px]">
                          {item.code}
                        </span>
                      </div>
                      <p className="pv-muted-text truncate text-[12.5px]">{item.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="pv-mono text-[13.5px] font-medium">{item.price}</span>
                    <button
                      type="button"
                      onClick={() => addToBag(item)}
                      className="pv-btn-row pressable"
                    >
                      Add to bag
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : activeCardVariant === 'alabaster-tile' ? (
            <div className={`grid gap-5 ${gridColsClass}`}>
              {filteredItems.map((item) => (
                <article key={item.id} className="flex flex-col gap-2.5">
                  <div className="pv-product-tile">
                    <span className="pv-vertical-tag">{item.tag}</span>
                    <button
                      type="button"
                      aria-label={`Quick add ${item.title}`}
                      onClick={() => addToBag(item)}
                      className="pv-quick-add pressable"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <div className="pv-product-tile-media">
                      <ObjectMedia item={item} />
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 text-[13.5px]">
                    <h3 className="truncate font-medium">{item.title}</h3>
                    <span className="pv-mono shrink-0 font-medium">{item.price}</span>
                  </div>
                  <p className="pv-muted-text -mt-1.5 text-[12px]">{item.subtitle}</p>
                </article>
              ))}
            </div>
          ) : activeCardVariant === 'swiss-index' ? (
            <div className={`grid gap-x-6 gap-y-8 ${gridColsClass}`}>
              {filteredItems.map((item) => (
                <article key={item.id} className="pv-swiss-rule">
                  <div className="pv-swiss-cutout">
                    <div className="h-full w-full overflow-hidden">
                      <ObjectMedia item={item} />
                    </div>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 text-[13.5px]">
                      <h3 className="font-medium leading-snug">{item.title}</h3>
                      <div className="pv-muted-text text-[12.5px]">{item.maker}</div>
                      <div className="pv-muted-text pv-mono text-[12px]">
                        {item.code} · {item.year}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="pv-mono text-[13px] font-medium">{item.price}</span>
                      <button
                        type="button"
                        onClick={() => addToBag(item)}
                        className="pv-muted-text shrink-0 text-[12px] font-medium underline underline-offset-4 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : activeCardVariant === 'saas-catalog' ? (
            <div className="space-y-6">
              <div className={`grid gap-4 ${gridColsClass}`}>
                {filteredItems.map((item) => (
                  <article key={item.id} className="pv-card pv-product-modular">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <span className="pv-row-avatar pv-mono flex h-9 w-9 shrink-0 items-center justify-center text-[11px] font-semibold">
                          {item.code.replace('PG-', '')}
                        </span>
                        <span className="pv-badge text-[11px]">{item.category}</span>
                      </div>
                      <div>
                        <h3 className="text-[14.5px] font-semibold">{item.title}</h3>
                        <p className="pv-muted-text mt-1 text-[12.5px] leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="pv-divider-top flex items-center justify-between pt-3">
                      <span className="pv-mono text-[13.5px] font-medium">{item.price}</span>
                      <button
                        type="button"
                        onClick={() => addToBag(item)}
                        className="pv-btn-row pressable"
                      >
                        Add to bag
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="pv-hairline-top pt-5">
                <div className="pv-eyebrow mb-3">Companion Workspace Modules</div>
                <div className={`grid gap-4 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
                  {WORKSPACE_MODULES.map((mod) => (
                    <div key={mod.code} className="pv-card pv-card-compact flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="pv-row-avatar pv-mono flex h-7 w-7 items-center justify-center text-[10.5px] font-semibold">
                            {mod.code}
                          </span>
                          <span className="pv-mono text-[12.5px] font-medium">{mod.price}</span>
                        </div>
                        <h3 className="mt-2.5 text-[14px] font-medium">{mod.name}</h3>
                        <p className="pv-muted-text mt-1 text-[12px] leading-relaxed">
                          {mod.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onShowToast(`Enabled ${mod.name} trial.`)}
                        className="pv-btn-row self-start pressable"
                      >
                        Enable module
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className={`grid gap-x-5 gap-y-7 ${gridColsClass}`}>
              {filteredItems.map((item) => (
                <article key={item.id} className="pv-product-portrait">
                  <div className="pv-portrait-media">
                    <ObjectMedia item={item} />
                  </div>
                  <div className="pv-hairline-top flex flex-col gap-1.5 pt-2.5">
                    <div className="flex items-baseline justify-between gap-2 text-[14px]">
                      <h3 className="truncate font-medium">{item.title}</h3>
                      <span className="pv-mono shrink-0 font-medium">{item.price}</span>
                    </div>
                    <p className="pv-muted-text text-[12.5px]">{item.subtitle}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="pv-muted-text pv-mono text-[11px]">{item.code}</span>
                      <button
                        type="button"
                        onClick={() => addToBag(item)}
                        className="pv-btn-row pressable"
                      >
                        Add to bag
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {hasPricingBlock && (
          <section className="pv-divider-top pt-6">
            <h2 className="pv-heading text-[18px] font-semibold">
              {hasRetainer ? 'Trade & Studio Retainer' : 'Membership Plans'}
            </h2>
            {hasRetainer ? (
              <div
                className={`pv-card pv-retainer-grid mt-4 ${
                  isMobileFrame ? '' : 'pv-retainer-grid-desktop'
                }`}
              >
                <div className="space-y-2">
                  <span className="pv-eyebrow">Quarterly Scope</span>
                  <h3 className="pv-heading text-[20px] font-semibold">
                    Penwith Trade &amp; Custom Mill Allocation
                  </h3>
                  <p className="pv-muted-text max-w-[46ch] text-[13px] leading-relaxed">
                    Reserved runs of stoneware, laid rag stationery, and anodized desk hardware billed through Tamar Pay with net-30 invoices.
                  </p>
                </div>
                <div className="pv-retainer-rate flex flex-col gap-3">
                  <div>
                    <div className="pv-heading pv-mono text-[26px] font-semibold">$2,400 / qtr</div>
                    <div className="pv-muted-text text-[12px]">Dedicated fulfillment · Quarterly review</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onShowToast('Trade retainer inquiry sent to Hanna Järvinen.')}
                    className="pv-btn-primary self-start pressable"
                  >
                    Request allocation
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`mt-4 grid grid-cols-1 gap-4 ${
                  isMobileFrame ? '' : 'sm:grid-cols-2'
                }`}
              >
                <div className="pv-card flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-[14px] font-medium">Reader</div>
                    <div className="pv-heading pv-mono mt-1 text-[26px] font-semibold">$0</div>
                    <p className="pv-muted-text mt-1 text-[12.5px]">
                      Quarterly dispatch notes and early batch announcements.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onShowToast('Reader plan selected.')}
                    className="pv-btn-secondary w-full justify-center"
                  >
                    Join free
                  </button>
                </div>
                <div className="pv-block-featured flex flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-semibold">Trade</span>
                      <span className="pv-badge">Recommended</span>
                    </div>
                    <div className="pv-heading pv-mono mt-1 text-[26px] font-semibold">
                      $49 / mo
                    </div>
                    <p className="pv-muted-text mt-1 text-[12.5px]">
                      Sample boxes, priority freight, and Tamar Pay net-30 terms.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onShowToast('Trade plan selected.')}
                    className="pv-btn-primary w-full justify-center"
                  >
                    Upgrade to Trade
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {hasEditorialFooter ? (
        <footer className="pv-divider-top px-6 py-8 text-[12.5px]">
          <div className={`grid grid-cols-2 gap-6 ${isMobileFrame ? '' : 'sm:grid-cols-4'}`}>
            <div>
              <div className="flex items-center gap-2 font-semibold">
                <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px]">
                  P
                </span>
                <span>Penwith</span>
              </div>
              <p className="pv-muted-text mt-2 text-[12px]">
                Quiet tools, archival paper, and small-batch desk objects.
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-medium">Catalog</div>
              <div className="pv-muted-text">Lighting</div>
              <div className="pv-muted-text">Paper &amp; Desk</div>
            </div>
            <div className="space-y-1">
              <div className="font-medium">Journal</div>
              <div className="pv-muted-text">Materials</div>
              <div className="pv-muted-text">Craft Notes</div>
            </div>
            <div className="space-y-1">
              <div className="font-medium">Studio</div>
              <div className="pv-muted-text">Tamar Pay</div>
              <div className="pv-muted-text">Shipping</div>
            </div>
          </div>
        </footer>
      ) : hasStatusBar ? (
        <footer className="pv-block-status-bar pv-mono flex items-center justify-between rounded-none border-x-0 border-b-0 px-5 py-2 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
            <span>
              {fontName} · {densityName}
            </span>
          </span>
          <span className="pv-muted-text">Penwith v2.6</span>
        </footer>
      ) : (
        <footer className="pv-divider-top flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-[12px]">
          <span className="pv-muted-text">Penwith Goods · Preview storefront</span>
          <span className="pv-muted-text">
            {fontName} · {densityName}
          </span>
        </footer>
      )}
    </div>
  );
}
