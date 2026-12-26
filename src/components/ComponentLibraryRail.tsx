import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Search, ShoppingBag, X } from 'lucide-react';
import {
  BLOCK_CATEGORIES,
  BLOCK_VARIANTS,
  type BlockCategoryId,
  type BlockVariant,
} from '../presets';
import { MAX_SELECTED_BLOCKS } from '../core/schema';
import type { StudioMode } from './LiveCanvas';

interface ComponentLibraryRailProps {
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

  const prevMobileOpenRef = useRef(false);
  const prevFocusRef = useRef<HTMLElement | null>(null);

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

  const selectedSet = useMemo(() => new Set(selectedBlocks), [selectedBlocks]);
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
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <section
        aria-label="Component library"
        data-testid="component-library-rail"
        inert={!isDesktop && !mobileOpen}
        className={`drawer-slide fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[min(300px,calc(100vw-32px))] shrink-0 flex-col border-r border-[#e7e7e4] bg-white max-lg:shadow-[16px_0_40px_-20px_rgba(24,24,27,0.22)] max-lg:transition-transform max-lg:duration-200 lg:static lg:z-auto lg:h-full lg:w-[244px] xl:w-[256px] lg:translate-x-0 lg:shadow-none lg:transition-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sticky Library Header */}
        <div className="shrink-0 space-y-2.5 border-b border-[#efefec] px-3.5 pt-3 pb-2.5">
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
                onClick={() => setFilter((prev) => (prev === 'selected' ? 'all' : 'selected'))}
                className={`pressable h-6 rounded-md border px-2 text-[11px] font-medium cursor-pointer ${
                  filter === 'selected'
                    ? 'border-[#18181b] bg-[#18181b] text-white'
                    : 'border-[#e5e5e2] bg-[#fafaf9] text-[#63636b] hover:text-[#18181b]'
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

          {/* Search Input */}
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

          {/* Single-Row Scrollable Category Chips */}
          <div
            role="group"
            aria-label="Filter component categories"
            className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-0.5"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#18181b] text-white'
                  : 'bg-[#f2f2f0] text-[#63636b] hover:text-[#18181b]'
              }`}
            >
              All
            </button>
            {BLOCK_CATEGORIES.map((cat) => {
              const active = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                    active
                      ? 'bg-[#18181b] text-white'
                      : 'bg-[#f2f2f0] text-[#63636b] hover:text-[#18181b]'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Component List */}
        <div
          data-testid="component-library-scroll"
          className="min-h-0 flex-1 overflow-y-auto px-2.5 py-2.5"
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
              {groupedBlocks.map(({ category, items }) => (
                <div key={category.id}>
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <span className="text-[11px] font-medium text-[#6e6e73]">
                      {category.shortLabel}
                    </span>
                    <span className="font-code text-[10px] text-[#8a8a92]">{items.length}</span>
                  </div>

                  <div className="space-y-1">
                    {items.map((variant) => {
                      const added = selectedSet.has(variant.id);
                      const isInspecting =
                        studioMode === 'components' && activeBlockId === variant.id;
                      const disabled = !added && atCap;

                      return (
                        <div
                          key={variant.id}
                          className={`group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 ${
                            isInspecting
                              ? 'border-[#18181b] bg-[#f7f7f5]'
                              : added
                                ? 'border-[#d6d6d0] bg-[#fafaf9] hover:border-[#b8b8b2]'
                                : 'border-transparent bg-transparent hover:border-[#eaeae7] hover:bg-[#fafaf9]'
                          }`}
                        >
                          <button
                            type="button"
                            data-testid={`library-preview-${variant.id}`}
                            onClick={() => handleSelectPreview(variant)}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <div className="truncate text-[12.5px] font-medium text-[#18181b]">
                              {variant.name}
                            </div>
                            <div className="truncate text-[11px] text-[#6e6e73]">
                              {variant.description}
                            </div>
                          </button>

                          <button
                            type="button"
                            aria-pressed={added}
                            disabled={disabled}
                            data-testid={`block-toggle-${variant.id}`}
                            aria-label={
                              added
                                ? `Remove ${variant.name} from Spec Bag`
                                : `Add ${variant.name} to Spec Bag`
                            }
                            title={added ? 'Remove from site & spec' : 'Add to site & spec'}
                            onClick={() => onToggleBlock(variant.id)}
                            className={`pressable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border cursor-pointer disabled:opacity-35 ${
                              added
                                ? 'border-[#18181b] bg-[#18181b] text-white'
                                : 'border-[#e5e5e2] bg-white text-[#63636b] hover:border-[#18181b] hover:text-[#18181b]'
                            }`}
                          >
                            {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Docked Footer: Spec Bag Summary */}
        <div className="shrink-0 border-t border-[#efefec] px-3.5 py-2.5">
          <button
            type="button"
            data-testid="library-open-bag-btn"
            onClick={() => {
              if (!isDesktop) onCloseMobile();
              onOpenSpecBag();
            }}
            className="pressable flex h-8 w-full items-center justify-between rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-3 text-[12px] font-medium text-[#18181b] hover:bg-[#f2f2f0] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShoppingBag className="h-3.5 w-3.5 text-[#6e6e73]" />
              <span>Spec Bag</span>
            </span>
            <span className="font-code text-[11px] text-[#63636b]">
              {selectedBlocks.length} / {MAX_SELECTED_BLOCKS}
            </span>
          </button>
        </div>
      </section>
    </>
  );
}
