import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Search, ShoppingBag, X } from 'lucide-react';
import {
  BLOCK_CATEGORIES,
  BLOCK_VARIANTS,
  getCardPreset,
  getControlPreset,
  isSingleActiveSlot,
  type BlockCategoryId,
  type BlockVariant,
  type TasteConfig,
} from '../presets';
import { MAX_SELECTED_BLOCKS } from '../core/schema';
import { BlockThumbnail } from './BlockThumbnail';
import type { StudioMode } from './LiveCanvas';

interface ComponentLibraryRailProps {
  config: TasteConfig;
  selectedBlocks: string[];
  activeBlockId: string;
  studioMode: StudioMode;
  desktopVisible: boolean;
  mobileOpen: boolean;
  onPreviewBlock: (blockId: string) => void;
  onToggleBlock: (blockId: string) => void;
  onOpenSpecBag: () => void;
  onCloseMobile: () => void;
}

type CategoryFilter = 'all' | 'selected' | BlockCategoryId;

function getInitialIsDesktop(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

export function ComponentLibraryRail({
  config,
  selectedBlocks,
  activeBlockId,
  studioMode,
  desktopVisible,
  mobileOpen,
  onPreviewBlock,
  onToggleBlock,
  onOpenSpecBag,
  onCloseMobile,
}: ComponentLibraryRailProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [isDesktop, setIsDesktop] = useState<boolean>(getInitialIsDesktop);
  const [bagBurstId, setBagBurstId] = useState<number | null>(null);

  const prevMobileOpenRef = useRef(false);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const prevSelectedCountRef = useRef(selectedBlocks.length);
  const burstSeqRef = useRef(0);
  const burstTimerRef = useRef<number | null>(null);
  const burstRafRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChangeMq = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      if (e.matches) onCloseMobile();
    };
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChangeMq);
    return () => mq.removeEventListener('change', onChangeMq);
  }, [onCloseMobile]);

  useEffect(() => {
    if (mobileOpen && !prevMobileOpenRef.current) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
    } else if (!mobileOpen && prevMobileOpenRef.current && prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
    prevMobileOpenRef.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    if (selectedBlocks.length > prevSelectedCountRef.current) {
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
    prevSelectedCountRef.current = selectedBlocks.length;
  }, [selectedBlocks.length]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      if (burstRafRef.current) window.cancelAnimationFrame(burstRafRef.current);
    };
  }, []);

  const activeColors = config.colors[config.previewMode];
  const cardPreset = getCardPreset(config.card);
  const controlPreset = getControlPreset(config.control);

  const selectedSet = useMemo(() => new Set(selectedBlocks), [selectedBlocks]);
  const selectedCategories = useMemo(() => {
    const set = new Set<BlockCategoryId>();
    for (const variant of BLOCK_VARIANTS) {
      if (selectedSet.has(variant.id)) {
        set.add(variant.category);
      }
    }
    return set;
  }, [selectedSet]);
  const atCap = selectedBlocks.length >= MAX_SELECTED_BLOCKS;

  const groupedBlocks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = BLOCK_VARIANTS.filter((variant) => {
      if (filter === 'selected' && !selectedSet.has(variant.id)) return false;
      if (filter !== 'all' && filter !== 'selected' && variant.category !== filter) return false;
      if (!q) return true;
      return (
        variant.name.toLowerCase().includes(q) ||
        variant.description.toLowerCase().includes(q) ||
        variant.category.toLowerCase().includes(q)
      );
    });

    return BLOCK_CATEGORIES.map((cat) => ({
      category: cat,
      items: matches.filter((b) => b.category === cat.id),
    })).filter((group) => group.items.length > 0);
  }, [filter, query, selectedSet]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<BlockCategoryId, number>();
    for (const v of BLOCK_VARIANTS) {
      counts.set(v.category, (counts.get(v.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const handleSelectPreview = (variant: BlockVariant) => {
    onPreviewBlock(variant.id);
    if (!isDesktop) {
      onCloseMobile();
    }
  };

  if (isDesktop && !desktopVisible) {
    return null;
  }

  return (
    <>
      {mobileOpen && !isDesktop && (
        <div
          className="fixed inset-0 z-40 touch-none bg-black/25 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <section
        aria-label="Component library"
        role={!isDesktop && mobileOpen ? 'dialog' : undefined}
        aria-modal={!isDesktop && mobileOpen ? true : undefined}
        data-testid="component-library-rail"
        inert={!isDesktop && !mobileOpen}
        className={`drawer-slide fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[min(300px,calc(100vw-32px))] shrink-0 flex-col border-r border-[#e7e7e4] bg-white max-lg:shadow-[16px_0_40px_-20px_rgba(24,24,27,0.22)] max-lg:transition-transform max-lg:duration-200 lg:static lg:z-auto lg:h-full lg:w-[244px] xl:w-[256px] lg:translate-x-0 lg:shadow-none lg:transition-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="shrink-0 space-y-2.5 border-b border-[#efefec] px-3 pt-3 pb-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[#18181b]">
                Components
              </h2>
              <span className="font-code rounded-md bg-[#f2f2f0] px-1.5 py-0.5 text-[10.5px] text-[#6e6e73]">
                {BLOCK_VARIANTS.length}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-pressed={filter === 'selected'}
                onClick={() => setFilter((prev) => (prev === 'selected' ? 'all' : 'selected'))}
                className={`pressable h-6 rounded-md border px-2 text-[11px] font-medium cursor-pointer ${
                  filter === 'selected'
                    ? 'border-[#18181b] bg-[#18181b] text-white'
                    : 'border-[#e5e5e2] bg-[#fafaf9] text-[#52525b] hover:text-[#18181b]'
                }`}
              >
                Added ({selectedBlocks.length})
              </button>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close component library"
                className="pressable inline-flex lg:hidden h-7 w-7 items-center justify-center rounded-md text-[#6e6e73] hover:bg-[#f2f2f0] hover:text-[#18181b] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6e6e73]" />
            <label htmlFor="formue-component-search" className="sr-only">
              Search component library
            </label>
            <input
              id="formue-component-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blocks…"
              className="h-8 w-full rounded-lg border border-[#e5e5e2] bg-[#fafaf9] pl-8 pr-7 text-[12px] text-[#18181b] placeholder:text-[#6e6e73] focus:border-[#18181b] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear component search"
                onClick={() => setQuery('')}
                className="absolute right-1.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`pressable h-7 shrink-0 rounded-md border px-2.5 text-[11px] font-medium cursor-pointer ${
                filter === 'all'
                  ? 'border-[#18181b] bg-[#18181b] text-white'
                  : 'border-[#e5e5e2] bg-[#fafaf9] text-[#52525b] hover:text-[#18181b]'
              }`}
            >
              All
            </button>
            <div className="relative min-w-0 flex-1">
              <label htmlFor="formue-component-category" className="sr-only">
                Filter component category
              </label>
              <select
                id="formue-component-category"
                aria-label="Filter component categories"
                value={filter}
                onChange={(e) => setFilter(e.target.value as CategoryFilter)}
                className="h-8 sm:h-7 w-full rounded-md border border-[#e5e5e2] bg-[#fafaf9] px-2 text-[11.5px] sm:text-[11px] font-medium text-[#18181b] focus:border-[#18181b] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="all">All categories ({BLOCK_VARIANTS.length})</option>
                <option value="selected">Added ({selectedBlocks.length})</option>
                {BLOCK_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.shortLabel} ({categoryCounts.get(cat.id) ?? 0})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div
          data-testid="component-library-scroll"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-2.5"
        >
          {groupedBlocks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#e5e5e2] bg-[#fafaf9] p-4 text-center">
              <div className="text-[12.5px] font-medium text-[#18181b]">
                {filter === 'selected' ? 'No blocks added yet' : 'No matching blocks'}
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#63636b]">
                {filter === 'selected'
                  ? 'Tap + on any component to add it to your site preview and compiled spec.'
                  : 'Try another keyword or clear your category filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
                className="mt-2.5 text-[11.5px] font-medium text-[#18181b] underline cursor-pointer"
              >
                Show all {BLOCK_VARIANTS.length}
              </button>
            </div>
          ) : (
            <div className="space-y-4 pb-2">
              {groupedBlocks.map(({ category, items }) => {
                const exclusive = isSingleActiveSlot(category.id);
                const selectedInCategory = items.filter((item) => selectedSet.has(item.id)).length;
                return (
                  <div key={category.id}>
                    <div className="mb-1.5 flex items-center justify-between gap-2 px-0.5">
                      <span className="truncate text-[11px] font-medium text-[#52525b]">
                        {category.shortLabel}
                      </span>
                      <span className="font-code shrink-0 text-[10.5px] text-[#6e6e73]">
                        {selectedInCategory > 0 ? `${selectedInCategory}/${items.length}` : items.length}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {items.map((variant) => {
                        const added = selectedSet.has(variant.id);
                        const isInspecting =
                          studioMode === 'components' && activeBlockId === variant.id;
                        const replacesExisting =
                          exclusive && !added && selectedCategories.has(variant.category);
                        const disabled = !added && atCap && !replacesExisting;

                        return (
                          <div
                            key={variant.id}
                            className={`group rounded-lg border p-1.5 ${
                              isInspecting
                                ? 'border-[#18181b] bg-[#f7f7f5]'
                                : added
                                  ? 'border-[#b8b8b2] bg-[#fafaf9] hover:border-[#8f8f88]'
                                  : 'border-[#eaeae7] bg-white hover:border-[#cfcfc9] hover:bg-[#fafaf9]'
                            }`}
                          >
                            <button
                              type="button"
                              data-testid={`library-preview-${variant.id}`}
                              onClick={() => handleSelectPreview(variant)}
                              aria-label={`Preview ${variant.name}`}
                              className="block w-full cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#18181b]"
                            >
                              <BlockThumbnail
                                variantId={variant.id}
                                colors={activeColors}
                                cardRadiusPx={cardPreset.radiusPx}
                                buttonRadiusPx={controlPreset.buttonRadiusPx}
                                compact
                              />
                            </button>

                            <div className="mt-1.5 flex items-center justify-between gap-1.5 px-0.5">
                              <div className="min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => handleSelectPreview(variant)}
                                  className="block max-w-full truncate text-left text-[12px] font-medium leading-tight text-[#18181b] hover:underline cursor-pointer"
                                >
                                  {variant.name}
                                </button>
                                {added && (
                                  <div className="mt-0.5 flex items-center gap-1 text-[10px] font-medium leading-none text-[#52525b]">
                                    <span
                                      className="inline-block h-1.5 w-1.5 rounded-full bg-[#18181b]"
                                      aria-hidden="true"
                                    />
                                    <span>{exclusive ? 'Active' : 'In Spec'}</span>
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                aria-pressed={added}
                                disabled={disabled}
                                data-testid={`block-toggle-${variant.id}`}
                                aria-label={
                                  added
                                    ? `Remove ${variant.name} from Spec Bag`
                                    : exclusive
                                      ? `Set ${variant.name} as active ${category.shortLabel}`
                                      : `Add ${variant.name} to Spec Bag`
                                }
                                title={
                                  added
                                    ? 'Remove from site & spec'
                                    : exclusive
                                      ? `Use as active ${category.shortLabel}`
                                      : 'Add to site & spec'
                                }
                                onClick={(e) => {
                                  if (!added) {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    window.dispatchEvent(
                                      new CustomEvent('formue:bag-fly', {
                                        detail: {
                                          x: rect.left + rect.width / 2,
                                          y: rect.top + rect.height / 2,
                                        },
                                      })
                                    );
                                  }
                                  onToggleBlock(variant.id);
                                }}
                                className={`pressable inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border cursor-pointer disabled:opacity-35 ${
                                  added
                                    ? 'border-[#18181b] bg-[#18181b] text-white'
                                    : 'border-[#e5e5e2] bg-white text-[#52525b] hover:border-[#18181b] hover:text-[#18181b]'
                                }`}
                              >
                                {added ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Plus className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-[#efefec] px-3 pt-2.5 pb-2.5">
          <div className="relative">
            <button
              type="button"
              data-testid="library-open-bag-btn"
              onClick={() => {
                if (!isDesktop) onCloseMobile();
                onOpenSpecBag();
              }}
              className={`pressable flex h-8 w-full items-center justify-between rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-3 text-[12px] font-medium text-[#18181b] hover:bg-[#f2f2f0] cursor-pointer ${
                bagBurstId !== null ? 'bag-pop' : ''
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <ShoppingBag className="h-3.5 w-3.5 text-[#6e6e73]" />
                <span>Spec Bag</span>
              </span>
              <span className="font-code text-[11px] text-[#52525b]">
                {selectedBlocks.length} / {MAX_SELECTED_BLOCKS}
              </span>
            </button>
            {bagBurstId !== null && (
              <span
                key={bagBurstId}
                aria-hidden="true"
                className="bag-float-up font-code pointer-events-none absolute -top-2.5 right-2.5 rounded-full bg-[#18181b] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white"
              >
                +1
              </span>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
