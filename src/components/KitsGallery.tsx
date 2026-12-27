import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Moon, Search, SlidersHorizontal, Sun } from 'lucide-react';
import type { TasteKitV1 } from '../core/schema';
import {
  getKitMeta,
  KIT_RHYTHM_OPTIONS,
  KIT_WARMTH_OPTIONS,
  type KitArchetype,
  type KitRhythm,
  type KitWarmth,
} from '../registry/kitMeta';
import { DOMAIN_ADDONS } from '../registry/loadAddons';
import { STARTER_KITS } from '../registry/loadKits';
import { fetchCommunityKits, IS_V2_API_ENABLED, type CommunityKitItem } from '../utils/api';
import { AppHeader, type DemoUser } from './AppHeader';
import { KitCard } from './KitCard';
import { SiteFooter } from './SiteFooter';

interface KitsGalleryProps {
  user: DemoUser | null;
  specBagCount?: number;
  onGoHome: () => void;
  onGoWorkbench: () => void;
  onGoKits: () => void;
  onGoSubmit: () => void;
  onGoAccount: () => void;
  onGoPrivacy: () => void;
  onOpenAuth: () => void;
  onOpenCommandPalette?: () => void;
  onOpenSpecBag?: () => void;
  onOpenExport?: () => void;
  onInspectKit: (kit: TasteKitV1) => void;
  onGrabKit: (kit: TasteKitV1) => void;
  onCustomizeKit: (kit: TasteKitV1) => void;
  onApplyAddon: (addonSlug: string) => void;
}

type DirectoryTab = 'curated' | 'addons' | 'community';
type PreviewModeSetting = 'default' | 'light' | 'dark';
type ArchetypeFilter = 'all' | KitArchetype;

const ARCHETYPE_FILTER_OPTIONS: ReadonlyArray<{ id: KitArchetype; label: string }> = [
  { id: 'storefront', label: 'Storefront' },
  { id: 'workspace', label: 'Workspace' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'technical', label: 'Technical' },
  { id: 'studio', label: 'Studio' },
];

const ARCHETYPE_LABELS: Readonly<Record<KitArchetype, string>> = {
  storefront: 'Storefront',
  workspace: 'Workspace',
  editorial: 'Editorial',
  technical: 'Technical',
  studio: 'Studio',
};

const WARMTH_LABELS: Readonly<Record<KitWarmth, string>> = {
  warm: 'Warm',
  neutral: 'Neutral',
  cool: 'Cool',
};

const RHYTHM_LABELS: Readonly<Record<KitRhythm, string>> = {
  airy: 'Airy',
  balanced: 'Balanced',
  dense: 'Dense',
};

interface RankedKitEntry {
  kit: TasteKitV1;
  score: number;
  tieScore: number;
  matchedCount: number;
  matchReason: string | null;
  isTopMatch: boolean;
  dimmed: boolean;
}

export function KitsGallery({
  user,
  specBagCount,
  onGoHome,
  onGoWorkbench,
  onGoKits,
  onGoSubmit,
  onGoAccount,
  onGoPrivacy,
  onOpenAuth,
  onOpenCommandPalette,
  onOpenSpecBag,
  onOpenExport,
  onInspectKit,
  onGrabKit,
  onCustomizeKit,
  onApplyAddon,
}: KitsGalleryProps) {
  const [directoryTab, setDirectoryTab] = useState<DirectoryTab>('curated');
  const [previewMode, setPreviewMode] = useState<PreviewModeSetting>('default');
  const [archetypeFilter, setArchetypeFilter] = useState<ArchetypeFilter>('all');
  const [query, setQuery] = useState('');
  const [communityKits, setCommunityKits] = useState<CommunityKitItem[]>([]);

  const [finderOpen, setFinderOpen] = useState(false);
  const [tasteBuilding, setTasteBuilding] = useState<KitArchetype | null>(null);
  const [tasteAtmosphere, setTasteAtmosphere] = useState<KitWarmth | null>(null);
  const [tasteRhythm, setTasteRhythm] = useState<KitRhythm | null>(null);

  const previewModeOverride: 'light' | 'dark' | undefined =
    previewMode === 'default' ? undefined : previewMode;

  const activePickLabels = useMemo(() => {
    const labels: string[] = [];
    if (tasteBuilding) labels.push(ARCHETYPE_LABELS[tasteBuilding]);
    if (tasteAtmosphere) labels.push(WARMTH_LABELS[tasteAtmosphere]);
    if (tasteRhythm) labels.push(RHYTHM_LABELS[tasteRhythm]);
    return labels;
  }, [tasteBuilding, tasteAtmosphere, tasteRhythm]);

  const activePickCount = activePickLabels.length;
  const hasTasteSelection = activePickCount > 0;

  const resetTasteFinder = () => {
    setTasteBuilding(null);
    setTasteAtmosphere(null);
    setTasteRhythm(null);
  };

  useEffect(() => {
    if (!IS_V2_API_ENABLED || directoryTab !== 'community') return;
    let active = true;
    fetchCommunityKits().then((items) => {
      if (active) setCommunityKits(items);
    });
    return () => {
      active = false;
    };
  }, [directoryTab]);

  const rankedKits = useMemo<RankedKitEntry[]>(() => {
    const q = query.trim().toLowerCase();

    const filtered = STARTER_KITS.filter((kit) => {
      const meta = getKitMeta(kit.slug);
      if (archetypeFilter !== 'all' && meta?.archetype !== archetypeFilter) return false;
      if (!q) return true;
      return (
        kit.name.toLowerCase().includes(q) ||
        kit.summary.toLowerCase().includes(q) ||
        kit.config.card.includes(q) ||
        kit.config.sidebar.includes(q) ||
        (meta?.archetype.includes(q) ?? false) ||
        (meta?.vibe.toLowerCase().includes(q) ?? false) ||
        (meta?.tagline.toLowerCase().includes(q) ?? false) ||
        (meta?.bestFor.some((item) => item.toLowerCase().includes(q)) ?? false)
      );
    });

    if (!hasTasteSelection) {
      return filtered.map((kit) => ({
        kit,
        score: 0,
        tieScore: 0,
        matchedCount: 0,
        matchReason: null,
        isTopMatch: false,
        dimmed: false,
      }));
    }

    const scored = filtered.map((kit, index) => {
      const meta = getKitMeta(kit.slug);
      const matched: string[] = [];
      let score = 0;
      let tieScore = 0;

      if (tasteBuilding && meta?.archetype === tasteBuilding) {
        score += 1;
        tieScore += 0.25;
        matched.push(ARCHETYPE_LABELS[tasteBuilding]);
      }
      if (tasteAtmosphere && meta?.warmth === tasteAtmosphere) {
        score += 1;
        tieScore += 0.1;
        matched.push(WARMTH_LABELS[tasteAtmosphere]);
      }
      if (tasteRhythm && meta?.rhythm === tasteRhythm) {
        score += 1;
        matched.push(RHYTHM_LABELS[tasteRhythm]);
      }

      return {
        kit,
        index,
        score,
        tieScore: score + tieScore,
        matchedCount: matched.length,
        matchReason: matched.length > 0 ? `Matches ${matched.join(' · ')}` : null,
      };
    });

    scored.sort((a, b) => {
      if (b.tieScore !== a.tieScore) return b.tieScore - a.tieScore;
      return a.index - b.index;
    });

    const maxScore = scored.reduce((max, item) => Math.max(max, item.score), 0);

    return scored.map((item, rankIdx) => ({
      kit: item.kit,
      score: item.score,
      tieScore: item.tieScore,
      matchedCount: item.matchedCount,
      matchReason: item.matchReason,
      isTopMatch: maxScore > 0 && item.score === maxScore && rankIdx < 3,
      dimmed: item.score === 0,
    }));
  }, [archetypeFilter, hasTasteSelection, query, tasteAtmosphere, tasteBuilding, tasteRhythm]);

  const topMatchEntry = useMemo(() => {
    if (!hasTasteSelection) return null;
    const first = rankedKits[0];
    return first && first.score > 0 ? first : null;
  }, [hasTasteSelection, rankedKits]);

  const exactTopMatchCount = useMemo(() => {
    if (!topMatchEntry) return 0;
    return rankedKits.filter((entry) => entry.score === topMatchEntry.score).length;
  }, [rankedKits, topMatchEntry]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b]">
      <AppHeader
        activeView="kits"
        user={user}
        specBagCount={specBagCount}
        onGoHome={onGoHome}
        onGoWorkbench={onGoWorkbench}
        onGoKits={onGoKits}
        onGoSubmit={onGoSubmit}
        onGoAccount={onGoAccount}
        onOpenAuth={onOpenAuth}
        onOpenCommandPalette={onOpenCommandPalette}
        onOpenSpecBag={onOpenSpecBag}
        onOpenExport={onOpenExport}
      />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-6 sm:px-8 sm:py-9">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e7e7e4] pb-5">
          <div className="max-w-xl">
            <h1 className="font-wordmark text-[30px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[38px]">
              Starter kits
            </h1>
            <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[#63636b]">
              Calibrated application archetypes verified for dual-mode WCAG 2.1 AA contrast. Grab any spec immediately or customize it in the workbench.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoSubmit}
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-3.5 text-[13px] font-medium text-[#18181b] hover:bg-[#fafaf9] cursor-pointer"
          >
            <span>Submit a kit</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#6e6e73]" />
          </button>
        </div>

        {directoryTab === 'curated' && (
          <div className="mt-5 rounded-2xl border border-[#e7e7e4] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFinderOpen((prev) => !prev)}
                  aria-expanded={finderOpen}
                  aria-controls="taste-finder-panel"
                  className="pressable inline-flex h-8 items-center gap-2 rounded-lg text-[13px] font-medium text-[#18181b] hover:text-[#3f3f46] cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#6e6e73]" />
                  <span>Find your style</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#6e6e73] transition-transform duration-150 ${
                      finderOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {!finderOpen && hasTasteSelection && (
                  <span className="truncate text-[12px] text-[#63636b]">
                    {activePickLabels.join(' · ')}
                  </span>
                )}
                {!finderOpen && !hasTasteSelection && (
                  <span className="hidden text-[12px] text-[#6e6e73] sm:inline">
                    Rank kits by what you are building, atmosphere, and rhythm
                  </span>
                )}
              </div>

              {hasTasteSelection && (
                <div className="flex items-center gap-2">
                  {!finderOpen && topMatchEntry && (
                    <button
                      type="button"
                      onClick={() => onCustomizeKit(topMatchEntry.kit)}
                      className="pressable inline-flex h-8 items-center gap-1 rounded-lg bg-[#18181b] px-3 text-[12px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
                    >
                      <span>Customize top match</span>
                      <ArrowRight className="h-3 w-3 opacity-80" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetTasteFinder}
                    className="h-8 px-1.5 text-[12px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>

            {finderOpen && (
              <div
                id="taste-finder-panel"
                className="space-y-3 border-t border-[#efefec] px-4 py-4 sm:px-5"
              >
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  <span className="w-24 shrink-0 text-[12px] font-medium text-[#63636b]">
                    Building
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ARCHETYPE_FILTER_OPTIONS.map((opt) => {
                      const active = tasteBuilding === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            const next = active ? null : opt.id;
                            setTasteBuilding(next);
                            if (next) setArchetypeFilter('all');
                          }}
                          className={`pressable h-8 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'border-[#18181b] bg-[#18181b] text-white'
                              : 'border-[#e5e5e2] bg-[#fafaf9] text-[#63636b] hover:border-[#d4d4d0] hover:text-[#18181b]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  <span className="w-24 shrink-0 text-[12px] font-medium text-[#63636b]">
                    Atmosphere
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {KIT_WARMTH_OPTIONS.map((opt) => {
                      const active = tasteAtmosphere === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            const next = active ? null : opt.id;
                            setTasteAtmosphere(next);
                            if (next && archetypeFilter !== 'all') setArchetypeFilter('all');
                          }}
                          className={`pressable h-8 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'border-[#18181b] bg-[#18181b] text-white'
                              : 'border-[#e5e5e2] bg-[#fafaf9] text-[#63636b] hover:border-[#d4d4d0] hover:text-[#18181b]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  <span className="w-24 shrink-0 text-[12px] font-medium text-[#63636b]">
                    Rhythm
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {KIT_RHYTHM_OPTIONS.map((opt) => {
                      const active = tasteRhythm === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            const next = active ? null : opt.id;
                            setTasteRhythm(next);
                            if (next && archetypeFilter !== 'all') setArchetypeFilter('all');
                          }}
                          className={`pressable h-8 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'border-[#18181b] bg-[#18181b] text-white'
                              : 'border-[#e5e5e2] bg-[#fafaf9] text-[#63636b] hover:border-[#d4d4d0] hover:text-[#18181b]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#efefec] pt-3">
                  <p className="text-[12.5px] text-[#63636b]">
                    {topMatchEntry ? (
                      <>
                        Top match:{' '}
                        <span className="font-medium text-[#18181b]">{topMatchEntry.kit.name}</span>
                        <span className="text-[#6e6e73]">
                          {' '}
                          ({topMatchEntry.score}/{activePickCount} criteria
                          {exactTopMatchCount > 1 ? ` · ${exactTopMatchCount} tied` : ''})
                        </span>
                      </>
                    ) : (
                      'Pick any combination to live-rank all 12 kits below. Non-matches gently dim.'
                    )}
                  </p>

                  {topMatchEntry && (
                    <button
                      type="button"
                      onClick={() => onCustomizeKit(topMatchEntry.kit)}
                      className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#18181b] px-3 text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
                    >
                      <span>Customize top match</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-80" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Kit catalog"
            className="inline-flex max-w-full items-center overflow-x-auto rounded-[10px] bg-[#eaeae6] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={directoryTab === 'curated'}
              onClick={() => setDirectoryTab('curated')}
              className={`whitespace-nowrap rounded-[8px] px-2.5 py-1.5 text-[12px] sm:px-3 sm:text-[13px] font-medium cursor-pointer ${
                directoryTab === 'curated'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              Curated ({STARTER_KITS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={directoryTab === 'addons'}
              onClick={() => setDirectoryTab('addons')}
              className={`whitespace-nowrap rounded-[8px] px-2.5 py-1.5 text-[12px] sm:px-3 sm:text-[13px] font-medium cursor-pointer ${
                directoryTab === 'addons'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              Add-ons ({DOMAIN_ADDONS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={directoryTab === 'community'}
              onClick={() => setDirectoryTab('community')}
              className={`whitespace-nowrap rounded-[8px] px-2.5 py-1.5 text-[12px] sm:px-3 sm:text-[13px] font-medium cursor-pointer ${
                directoryTab === 'community'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              Community
            </button>
          </div>

          {directoryTab !== 'addons' && (
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              {directoryTab === 'curated' && (
                <div className="relative min-w-[140px] flex-1 sm:flex-none">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6e6e73]" />
                  <label htmlFor="kits-search-input" className="sr-only">
                    Filter starter kits
                  </label>
                  <input
                    id="kits-search-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter kits…"
                    className="h-8 w-full rounded-lg border border-[#e5e5e2] bg-white pl-8 pr-3 text-[12.5px] text-[#18181b] placeholder:text-[#6e6e73] focus:border-[#18181b] focus:outline-none sm:w-48"
                  />
                </div>
              )}

              {(directoryTab === 'curated' || communityKits.length > 0) && (
              <div
                role="group"
                aria-label="Preview polarity"
                className="inline-flex items-center rounded-[9px] border border-[#e5e5e2] bg-white p-0.5 text-[12px]"
              >
                {(
                  [
                    { id: 'default', label: 'Default' },
                    { id: 'light', label: 'Light' },
                    { id: 'dark', label: 'Dark' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={previewMode === m.id}
                    onClick={() => setPreviewMode(m.id)}
                    className={`inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 font-medium cursor-pointer ${
                      previewMode === m.id
                        ? 'bg-[#f2f2f0] text-[#18181b]'
                        : 'text-[#6e6e73] hover:text-[#18181b]'
                    }`}
                  >
                    {m.id === 'light' && <Sun className="h-3 w-3" aria-hidden="true" />}
                    {m.id === 'dark' && <Moon className="h-3 w-3" aria-hidden="true" />}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
              )}
            </div>
          )}
        </div>

        {directoryTab === 'curated' && !finderOpen && (
          <div
            role="group"
            aria-label="Filter by archetype"
            className="mt-3 flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              aria-pressed={archetypeFilter === 'all'}
              onClick={() => setArchetypeFilter('all')}
              className={`h-8 rounded-lg border px-2.5 text-[12px] font-medium transition-colors duration-150 cursor-pointer sm:px-3 sm:text-[12.5px] ${
                archetypeFilter === 'all'
                  ? 'border-[#18181b] bg-[#18181b] text-white'
                  : 'border-[#e5e5e2] bg-white text-[#63636b] hover:border-[#d4d4d0] hover:text-[#18181b]'
              }`}
            >
              All
            </button>
            {ARCHETYPE_FILTER_OPTIONS.map((opt) => {
              const active = archetypeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setArchetypeFilter(active ? 'all' : opt.id)}
                  className={`h-8 rounded-lg border px-2.5 text-[12px] font-medium transition-colors duration-150 cursor-pointer sm:px-3 sm:text-[12.5px] ${
                    active
                      ? 'border-[#18181b] bg-[#18181b] text-white'
                      : 'border-[#e5e5e2] bg-white text-[#63636b] hover:border-[#d4d4d0] hover:text-[#18181b]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {directoryTab === 'curated' ? (
          rankedKits.length > 0 ? (
            <section
              aria-label="Curated starter kits"
              className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {rankedKits.map((entry) => (
                <KitCard
                  key={entry.kit.slug}
                  kit={entry.kit}
                  previewModeOverride={previewModeOverride}
                  matchReason={entry.matchReason}
                  isTopMatch={entry.isTopMatch}
                  dimmed={entry.dimmed}
                  onInspect={onInspectKit}
                  onGrab={onGrabKit}
                  onCustomize={onCustomizeKit}
                />
              ))}
            </section>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#e7e7e4] bg-white p-10 text-center">
              <p className="text-[14px] text-[#63636b]">No starter kits match that search.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setArchetypeFilter('all');
                }}
                className="mt-3 text-[13px] font-medium text-[#18181b] underline cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )
        ) : directoryTab === 'addons' ? (
          <section
            aria-label="Official domain add-ons"
            className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3"
          >
            {DOMAIN_ADDONS.map((addon) => (
              <div
                key={addon.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#e7e7e4] bg-white p-6"
              >
                <div>
                  <div className="font-code flex items-center justify-between text-[11px] text-[#6e6e73]">
                    <span>{addon.schema}</span>
                    <span>{addon.rules.length} rules · {addon.license}</span>
                  </div>
                  <h2 className="mt-2.5 text-[16px] font-medium tracking-[-0.01em] text-[#18181b]">
                    {addon.name}
                  </h2>
                  <p className="mt-1 text-[13px] leading-[1.55] text-[#63636b]">{addon.summary}</p>
                  <ul className="mt-4 space-y-2 border-t border-[#efefec] pt-4 text-[12.5px] leading-[1.5] text-[#18181b]">
                    {addon.rules.map((rule) => (
                      <li key={rule} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-[#efefec] pt-4">
                  <button
                    type="button"
                    onClick={() => onApplyAddon(addon.slug)}
                    className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#18181b] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
                  >
                    <span>Use in workbench</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-80" />
                  </button>
                </div>
              </div>
            ))}
          </section>
        ) : communityKits.length > 0 ? (
          <section
            aria-label="Community starter kits"
            className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {communityKits.map((item) => (
              <KitCard
                key={item.kit.slug}
                kit={item.kit}
                previewModeOverride={previewModeOverride}
                onInspect={onInspectKit}
                onGrab={onGrabKit}
                onCustomize={onCustomizeKit}
              />
            ))}
          </section>
        ) : (
          <section
            aria-label="Community registry preview"
            className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            <div className="rounded-2xl border border-[#e7e7e4] bg-white p-7 lg:col-span-7">
              <h2 className="font-wordmark text-[26px] font-medium tracking-[-0.02em] text-[#18181b]">
                Community registry
              </h2>
              <p className="mt-2 max-w-lg text-[14px] leading-[1.6] text-[#63636b]">
                Community-contributed kits and domain add-ons appear here once published. Every submission passes dual-mode WCAG 2.1 AA contrast, OKLab near-duplicate checks, and strict CC0-1.0 licensing.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onGoSubmit}
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
                >
                  <span>Submit a kit</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-80" />
                </button>
                <button
                  type="button"
                  onClick={onGoWorkbench}
                  className="pressable inline-flex h-9 items-center rounded-lg border border-[#e5e5e2] bg-white px-3.5 text-[13px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
                >
                  Dial in workbench
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e7e7e4] bg-white p-6 lg:col-span-5">
              <div className="text-[13px] font-medium text-[#18181b]">How publishing works</div>
              <ul className="mt-3 divide-y divide-[#efefec] text-[13px] text-[#63636b]">
                <li className="py-2.5">
                  <span className="font-medium text-[#18181b]">Taste Kits (formue/v1)</span> —
                  Closed visual tokens &amp; presets validated automatically via CI / web submit.
                </li>
                <li className="py-2.5">
                  <span className="font-medium text-[#18181b]">Domain Add-ons</span> —
                  Natural-language rules (≤ 6 lines) always pass human security review before publishing.
                </li>
                <li className="py-2.5">
                  <span className="font-medium text-[#18181b]">Zero-friction export</span> —
                  Everyone can copy SKILL.md and formue-tokens.css without signing in.
                </li>
              </ul>
            </div>
          </section>
        )}
      </main>

      <SiteFooter
        onGoHome={onGoHome}
        onGoWorkbench={onGoWorkbench}
        onGoKits={onGoKits}
        onGoSubmit={onGoSubmit}
        onGoPrivacy={onGoPrivacy}
      />
    </div>
  );
}
