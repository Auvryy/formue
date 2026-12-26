import { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  BLOCK_CATEGORIES,
  BLOCK_VARIANTS,
  getBlockVariant,
  type BlockVariant,
} from '../presets';
import { MAX_SELECTED_BLOCKS } from '../core/schema';

interface SpecBagDrawerProps {
  open: boolean;
  selectedBlocks: string[];
  onClose: () => void;
  onRemoveBlock: (blockId: string) => void;
  onClearBlocks: () => void;
  onBrowseBlocks: () => void;
  onExportBundle: () => void;
}

export function SpecBagDrawer({
  open,
  selectedBlocks,
  onClose,
  onRemoveBlock,
  onClearBlocks,
  onBrowseBlocks,
  onExportBundle,
}: SpecBagDrawerProps) {
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
  }, [open]);

  const grouped = useMemo(() => {
    const items = selectedBlocks
      .map((id) => getBlockVariant(id))
      .filter((b): b is BlockVariant => Boolean(b));

    return BLOCK_CATEGORIES.map((cat) => ({
      category: cat,
      blocks: items.filter((b) => b.category === cat.id),
    })).filter((g) => g.blocks.length > 0);
  }, [selectedBlocks]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Spec Bag"
      data-testid="spec-bag-drawer"
    >
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="sheet-enter relative z-10 flex h-full w-full max-w-[390px] flex-col border-l border-[#e7e7e4] bg-white shadow-[-20px_0_50px_-24px_rgba(24,24,27,0.22)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#efefec] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#18181b]" aria-hidden="true" />
            <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[#18181b]">
              Spec Bag
            </h2>
            <span className="font-code rounded-md bg-[#f2f2f0] px-1.5 py-0.5 text-[11px] text-[#6e6e73]">
              {selectedBlocks.length} / {MAX_SELECTED_BLOCKS}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {selectedBlocks.length > 0 && (
              <button
                type="button"
                onClick={onClearBlocks}
                className="text-[12px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Spec Bag"
              className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {grouped.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e5e5e2] bg-[#fafaf9] p-6">
              <div className="text-[14px] font-medium text-[#18181b]">No UI blocks added yet</div>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#63636b]">
                Pick product cards, search bars, button systems, footers, or pricing tiers in the Blocks catalog. Everything you add compiles straight into SKILL.md and COMPONENTS.md.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseBlocks();
                }}
                className="pressable mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#18181b] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
              >
                <span>Browse {BLOCK_VARIANTS.length} blocks</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-80" />
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {grouped.map(({ category, blocks }) => (
                <section key={category.id}>
                  <div className="mb-2 text-[11.5px] font-medium text-[#6e6e73]">
                    {category.label}
                  </div>
                  <ul className="space-y-2">
                    {blocks.map((block) => (
                      <li
                        key={block.id}
                        className="rounded-xl border border-[#e7e7e4] bg-[#fafaf9] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium text-[#18181b]">
                              {block.name}
                            </div>
                            <p className="mt-0.5 text-[12px] leading-[1.45] text-[#63636b]">
                              {block.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveBlock(block.id)}
                            aria-label={`Remove ${block.name}`}
                            className="pressable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#6e6e73] hover:bg-[#efefec] hover:text-[#18181b] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="font-code mt-2 truncate rounded-md border border-[#eaeae7] bg-white px-2 py-1 text-[10.5px] text-[#63636b]">
                          {block.tailwindSpec}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#efefec] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onBrowseBlocks();
            }}
            className="pressable inline-flex h-9 items-center rounded-lg border border-[#e5e5e2] bg-white px-3 text-[12.5px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
          >
            Add more
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onExportBundle();
            }}
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
          >
            <span>Export Spec</span>
            <ArrowRight className="h-3.5 w-3.5 opacity-80" />
          </button>
        </div>
      </div>
    </div>
  );
}
