import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import type { TasteKitV1 } from '../core/schema';
import { DOMAIN_ADDONS } from '../registry/loadAddons';
import { STARTER_KITS } from '../registry/loadKits';
import { fetchCommunityKits, IS_V2_API_ENABLED, type CommunityKitItem } from '../utils/api';
import { AppHeader, type DemoUser } from './AppHeader';
import { KitCard } from './KitCard';
import { SiteFooter } from './SiteFooter';

interface KitsGalleryProps {
  user: DemoUser | null;
  onGoHome: () => void;
  onGoWorkbench: () => void;
  onGoKits: () => void;
  onGoSubmit: () => void;
  onGoAccount: () => void;
  onGoPrivacy: () => void;
  onOpenAuth: () => void;
  onInspectKit: (kit: TasteKitV1) => void;
  onGrabKit: (kit: TasteKitV1) => void;
  onCustomizeKit: (kit: TasteKitV1) => void;
  onApplyAddon: (addonSlug: string) => void;
}

type DirectoryTab = 'curated' | 'addons' | 'community';
type ModeFilter = 'all' | 'light' | 'dark';

export function KitsGallery({
  user,
  onGoHome,
  onGoWorkbench,
  onGoKits,
  onGoSubmit,
  onGoAccount,
  onGoPrivacy,
  onOpenAuth,
  onInspectKit,
  onGrabKit,
  onCustomizeKit,
  onApplyAddon,
}: KitsGalleryProps) {
  const [directoryTab, setDirectoryTab] = useState<DirectoryTab>('curated');
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
  const [query, setQuery] = useState('');
  const [communityKits, setCommunityKits] = useState<CommunityKitItem[]>([]);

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

  const filteredKits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STARTER_KITS.filter((kit) => {
      if (modeFilter !== 'all' && kit.config.defaultPreviewMode !== modeFilter) return false;
      if (!q) return true;
      return (
        kit.name.toLowerCase().includes(q) ||
        kit.summary.toLowerCase().includes(q) ||
        kit.config.card.includes(q) ||
        kit.config.sidebar.includes(q)
      );
    });
  }, [modeFilter, query]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b]">
      <AppHeader
        activeView="kits"
        user={user}
        onGoHome={onGoHome}
        onGoWorkbench={onGoWorkbench}
        onGoKits={onGoKits}
        onGoSubmit={onGoSubmit}
        onGoAccount={onGoAccount}
        onOpenAuth={onOpenAuth}
      />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e7e7e4] pb-7">
          <div className="max-w-xl">
            <h1 className="font-wordmark text-[34px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[44px]">
              Starter kits
            </h1>
            <p className="mt-2 text-[15px] leading-[1.6] text-[#63636b]">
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

        {/* Directory Controls Bar: Curated | Community + Search + Mode Filter */}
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

          {directoryTab === 'curated' && (
            <div className="flex w-full sm:w-auto flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-none">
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
                  className="h-8 w-full rounded-lg border border-[#e5e5e2] bg-white pl-8 pr-3 text-[12.5px] text-[#18181b] placeholder:text-[#6e6e73] focus:border-[#18181b] focus:outline-none sm:w-52"
                />
              </div>

              <div className="inline-flex rounded-[9px] border border-[#e5e5e2] bg-white p-0.5 text-[12px]">
                {(['all', 'light', 'dark'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModeFilter(m)}
                    className={`rounded-[6px] px-2.5 py-1 font-medium capitalize cursor-pointer ${
                      modeFilter === m
                        ? 'bg-[#f2f2f0] text-[#18181b]'
                        : 'text-[#6e6e73] hover:text-[#18181b]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {directoryTab === 'curated' ? (
          filteredKits.length > 0 ? (
            <section
              aria-label="Curated starter kits"
              className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredKits.map((kit) => (
                <KitCard
                  key={kit.slug}
                  kit={kit}
                  onInspect={onInspectKit}
                  onGrab={onGrabKit}
                  onCustomize={onCustomizeKit}
                />
              ))}
            </section>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#e7e7e4] bg-white p-10 text-center">
              <p className="text-[14px] text-[#63636b]">No starter kits match that filter.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setModeFilter('all');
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
