import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  FileCode2,
  Moon,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { TasteKitV1 } from '../core/schema';
import { DOMAIN_ADDONS } from '../registry/loadAddons';
import { STARTER_KITS } from '../registry/loadKits';
import type { SavedTasteEntry } from '../utils/savedTastes';

interface CommandItem {
  id: string;
  group: 'Actions' | 'Saved presets' | 'Starter kits' | 'Domain add-ons';
  label: string;
  meta: string;
  swatches?: [string, string];
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  previewMode: 'light' | 'dark';
  savedTastes: SavedTasteEntry[];
  onClose: () => void;
  onSelectKit: (kit: TasteKitV1) => void;
  onLoadSavedPreset: (entry: SavedTasteEntry) => void;
  onApplyAddon: (slug: string) => void;
  onOpenExport: () => void;
  onOpenCssImport: () => void;
  onToggleMode: () => void;
  onGoKits: () => void;
  onGoSubmit: () => void;
}

export function CommandPalette({
  open,
  previewMode,
  savedTastes,
  onClose,
  onSelectKit,
  onLoadSavedPreset,
  onApplyAddon,
  onOpenExport,
  onOpenCssImport,
  onToggleMode,
  onGoKits,
  onGoSubmit,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      {
        id: 'action-export',
        group: 'Actions',
        label: 'Export SKILL.md, DESIGN.md & tokens.css',
        meta: 'Ctrl+E',
        keywords: 'export skill design tokens css zip download copy',
        run: () => {
          onClose();
          onOpenExport();
        },
      },
      {
        id: 'action-toggle-mode',
        group: 'Actions',
        label: previewMode === 'dark' ? 'Switch preview to Light mode' : 'Switch preview to Dark mode',
        meta: 'Alt+D',
        keywords: 'theme light dark mode toggle preview',
        run: () => {
          onClose();
          onToggleMode();
        },
      },
      {
        id: 'action-css-import',
        group: 'Actions',
        label: 'Import globals.css tokens',
        meta: 'Existing-App',
        keywords: 'import css globals tailwind shadcn oklch',
        run: () => {
          onClose();
          onOpenCssImport();
        },
      },
      {
        id: 'action-kits',
        group: 'Actions',
        label: 'Browse starter kits & add-ons',
        meta: '#/kits',
        keywords: 'browse gallery directory catalog starter kits',
        run: () => {
          onClose();
          onGoKits();
        },
      },
      {
        id: 'action-submit',
        group: 'Actions',
        label: 'Submit a kit or domain add-on',
        meta: '#/submit',
        keywords: 'submit publish contribute pr json',
        run: () => {
          onClose();
          onGoSubmit();
        },
      },
    ];

    const kits: CommandItem[] = STARTER_KITS.map((kit) => {
      const mode = kit.config.defaultPreviewMode;
      const palette = kit.config.colors[mode];
      return {
        id: `kit-${kit.slug}`,
        group: 'Starter kits',
        label: kit.name,
        meta: `${mode === 'dark' ? 'Dark' : 'Light'} · ${kit.config.density}`,
        swatches: [palette.bg, palette.accent],
        keywords: `${kit.name} ${kit.slug} ${kit.summary} ${kit.config.card} ${kit.config.sidebar} ${mode}`,
        run: () => {
          onClose();
          onSelectKit(kit);
        },
      };
    });

    const addons: CommandItem[] = DOMAIN_ADDONS.map((addon) => ({
      id: `addon-${addon.slug}`,
      group: 'Domain add-ons',
      label: addon.name,
      meta: `${addon.rules.length} rules`,
      keywords: `${addon.name} ${addon.slug} ${addon.summary} addon rules`,
      run: () => {
        onClose();
        onApplyAddon(addon.slug);
      },
    }));

    const saved: CommandItem[] = savedTastes.map((entry) => {
      const palette = entry.config.colors[entry.config.previewMode];
      return {
        id: entry.id,
        group: 'Saved presets',
        label: entry.name,
        meta: `${entry.config.previewMode === 'dark' ? 'Dark' : 'Light'} · local`,
        swatches: [palette.bg, palette.accent],
        keywords: `${entry.name} saved local custom preset`,
        run: () => {
          onClose();
          onLoadSavedPreset(entry);
        },
      };
    });

    return [...actions, ...saved, ...kits, ...addons];
  }, [
    previewMode,
    savedTastes,
    onClose,
    onOpenExport,
    onToggleMode,
    onOpenCssImport,
    onGoKits,
    onGoSubmit,
    onSelectKit,
    onLoadSavedPreset,
    onApplyAddon,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
    >
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="sheet-enter relative z-10 flex max-h-[70dvh] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-[#e5e5e2] bg-white shadow-[0_24px_64px_-20px_rgba(24,24,27,0.24)]">
        <div className="flex items-center gap-2.5 border-b border-[#efefec] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#6e6e73]" aria-hidden="true" />
          <label htmlFor="formue-command-input" className="sr-only">
            Search kits, domain add-ons, or actions
          </label>
          <input
            ref={inputRef}
            id="formue-command-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
                );
              } else if (e.key === 'Enter' && filtered[safeIndex]) {
                e.preventDefault();
                filtered[safeIndex].run();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder="Jump to a kit, add-on, or action…"
            className="h-7 w-full bg-transparent text-[14px] text-[#18181b] placeholder:text-[#6e6e73] focus:outline-none"
          />
          <kbd className="font-code rounded-md border border-[#e5e5e2] bg-[#fafaf9] px-1.5 py-0.5 text-[10.5px] text-[#6e6e73]">
            ESC
          </kbd>
        </div>

        <div className="flex-1 overflow-y-auto p-2" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <div className="px-3 py-8 text-center text-[13px] text-[#6e6e73]">
              No matching kits or actions.
            </div>
          ) : (
            (['Actions', 'Saved presets', 'Starter kits', 'Domain add-ons'] as const).map((group) => {
              const groupItems = filtered.filter((item) => item.group === group);
              if (groupItems.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-2.5 py-1 text-[11px] font-medium text-[#6e6e73]">{group}</div>
                  {groupItems.map((item) => {
                    const flatIndex = filtered.indexOf(item);
                    const selected = flatIndex === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={item.run}
                        className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-[13px] cursor-pointer ${
                          selected
                            ? 'bg-[#f2f2f0] font-medium text-[#18181b]'
                            : 'text-[#18181b] hover:bg-[#f7f7f5]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          {item.swatches ? (
                            <span className="flex shrink-0 items-center -space-x-1">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-[#d4d4d0]"
                                style={{ backgroundColor: item.swatches[0] }}
                              />
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-[#d4d4d0]"
                                style={{ backgroundColor: item.swatches[1] }}
                              />
                            </span>
                          ) : item.id === 'action-export' ? (
                            <Download className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                          ) : item.id === 'action-toggle-mode' ? (
                            previewMode === 'dark' ? (
                              <Sun className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                            ) : (
                              <Moon className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                            )
                          ) : item.id === 'action-css-import' ? (
                            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                          ) : item.group === 'Domain add-ons' ? (
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                          ) : (
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                          )}
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="font-code shrink-0 text-[11px] text-[#6e6e73]">
                          {item.meta}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
