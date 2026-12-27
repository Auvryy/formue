import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Flag, SlidersHorizontal } from 'lucide-react';
import {
  ANTI_TASTE_RULES,
  getCardPreset,
  getControlPreset,
  getDensityPreset,
  getFontPairing,
  getSidebarPreset,
  getTablePreset,
  type ThemeMode,
} from '../presets';
import { auditPaletteContrast, contrastRatio } from '../core/color';
import type { TasteKitV1 } from '../core/schema';
import { getStarterKit } from '../registry/loadKits';
import {
  fetchKitBySlug,
  IS_V2_API_ENABLED,
  reportCommunityKit,
  type CommunityKitItem,
  type LiveUser,
} from '../utils/api';
import { AppHeader } from './AppHeader';
import { KitMiniature } from './KitMiniature';
import { SiteFooter } from './SiteFooter';

interface KitDetailPageProps {
  slug: string;
  user: LiveUser | null;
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
  onOpenCreator: (handle: string) => void;
  onOpenKit: (slug: string) => void;
  onGrabKit: (kit: TasteKitV1) => void;
  onCustomizeKit: (kit: TasteKitV1) => void;
}

const REPORT_REASONS: ReadonlyArray<{
  id: 'impersonation' | 'spam' | 'broken_contrast' | 'inappropriate';
  label: string;
}> = [
  { id: 'impersonation', label: 'Impersonation / trademark' },
  { id: 'broken_contrast', label: 'Broken contrast' },
  { id: 'spam', label: 'Spam / near-duplicate' },
  { id: 'inappropriate', label: 'Inappropriate content' },
];

export function KitDetailPage({
  slug,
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
  onOpenCreator,
  onOpenKit,
  onGrabKit,
  onCustomizeKit,
}: KitDetailPageProps) {
  const staticKit = useMemo(() => getStarterKit(slug) ?? null, [slug]);
  const [liveItem, setLiveItem] = useState<CommunityKitItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState<ThemeMode>(
    staticKit?.config.defaultPreviewMode ?? 'light'
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  useEffect(() => {
    setReportOpen(false);
    setReportStatus(null);
    if (staticKit) {
      setLiveItem(null);
      setPreviewMode(staticKit.config.defaultPreviewMode);
      return;
    }
    if (!IS_V2_API_ENABLED) {
      setLiveItem(null);
      return;
    }
    let active = true;
    setLoading(true);
    fetchKitBySlug(slug).then((item) => {
      if (!active) return;
      setLiveItem(item);
      if (item) setPreviewMode(item.kit.config.defaultPreviewMode);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug, staticKit]);

  const kit = staticKit ?? liveItem?.kit ?? null;
  const tier = staticKit ? 'official' : (liveItem?.tier ?? 'community');

  const previewKit = useMemo<TasteKitV1 | null>(() => {
    if (!kit) return null;
    return {
      ...kit,
      config: { ...kit.config, defaultPreviewMode: previewMode },
    };
  }, [kit, previewMode]);

  const audit = useMemo(
    () => (kit ? auditPaletteContrast(kit.config.colors) : null),
    [kit]
  );

  const handleReport = async (
    reason: 'impersonation' | 'spam' | 'broken_contrast' | 'inappropriate'
  ) => {
    if (!kit) return;
    const res = await reportCommunityKit(kit.slug, reason);
    setReportOpen(false);
    setReportStatus(
      res.ok ? 'Report recorded for moderation review.' : res.error || 'Could not submit report.'
    );
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b]">
      <AppHeader
        activeView="kit-detail"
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

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <button
          type="button"
          onClick={onGoKits}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to starter kits</span>
        </button>

        {loading ? (
          <div className="mt-8 rounded-2xl border border-[#e7e7e4] bg-white p-10 text-center text-[14px] text-[#63636b]">
            Loading kit…
          </div>
        ) : !kit || !previewKit ? (
          <div className="mt-8 rounded-2xl border border-[#e7e7e4] bg-white p-10 text-center">
            <h1 className="font-wordmark text-[28px] font-medium text-[#18181b]">Kit not found</h1>
            <p className="mt-2 text-[14px] text-[#63636b]">
              This starter kit does not exist or was unpublished.
            </p>
            <button
              type="button"
              onClick={onGoKits}
              className="pressable mt-5 inline-flex h-9 items-center rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white cursor-pointer"
            >
              Browse starter kits
            </button>
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#e7e7e4] pb-7">
              <div className="max-w-2xl">
                <div className="font-code flex flex-wrap items-center gap-2 text-[11.5px] text-[#6e6e73]">
                  <span className="rounded-md border border-[#e5e5e2] bg-white px-2 py-0.5 text-[#18181b]">
                    {tier === 'official' ? 'Official kit' : tier === 'curated' ? 'Curated' : 'Community · unaffiliated'}
                  </span>
                  <span>{kit.schema}</span>
                  <span>·</span>
                  <span>{kit.license}</span>
                  <span>·</span>
                  {kit.author !== 'Former contributor' ? (
                    <button
                      type="button"
                      onClick={() => onOpenCreator(kit.author)}
                      className="text-[#18181b] hover:underline cursor-pointer"
                    >
                      @{kit.author}
                    </button>
                  ) : (
                    <span>Former contributor</span>
                  )}
                  {kit.forkedFrom && (
                    <>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => onOpenKit(kit.forkedFrom!)}
                        className="hover:text-[#18181b] hover:underline cursor-pointer"
                      >
                        forked from {kit.forkedFrom}
                      </button>
                    </>
                  )}
                </div>

                <h1 className="font-wordmark mt-3 text-[34px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[44px]">
                  {kit.name}
                </h1>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#63636b]">{kit.summary}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onGrabKit(kit)}
                  className="pressable inline-flex h-9 items-center rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
                >
                  Grab spec
                </button>
                <button
                  type="button"
                  onClick={() => onCustomizeKit(kit)}
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-3.5 text-[13px] font-medium text-[#18181b] hover:bg-[#fafaf9] cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#6e6e73]" />
                  <span>Customize</span>
                </button>
                {IS_V2_API_ENABLED && tier === 'community' && user?.isLiveSession && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setReportOpen((v) => !v)}
                      aria-label="Report kit"
                      className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e5e5e2] bg-white text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                    {reportOpen && (
                      <div className="popover-enter absolute right-0 top-11 z-20 w-56 rounded-xl border border-[#e5e5e2] bg-white p-1.5 shadow-[0_14px_34px_-14px_rgba(24,24,27,0.2)]">
                        {REPORT_REASONS.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleReport(r.id)}
                            className="flex w-full items-center rounded-lg px-2.5 py-2 text-left text-[12.5px] text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {reportStatus && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-[#e5e5e2] bg-white px-4 py-2.5 text-[12.5px] text-[#18181b]"
              >
                {reportStatus}
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <section className="overflow-hidden rounded-2xl border border-[#e7e7e4] bg-white">
                  <div className="flex items-center justify-between border-b border-[#efefec] px-4 py-2.5">
                    <span className="text-[12.5px] font-medium text-[#18181b]">Preview</span>
                    <div className="inline-flex rounded-[8px] bg-[#f2f2f0] p-0.5 text-[11.5px]">
                      {(['light', 'dark'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPreviewMode(m)}
                          className={`rounded-[6px] px-2.5 py-0.5 font-medium capitalize cursor-pointer ${
                            previewMode === m
                              ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                              : 'text-[#6e6e73] hover:text-[#18181b]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <KitMiniature kit={previewKit} />
                </section>

                <section className="rounded-2xl border border-[#e7e7e4] bg-white p-5">
                  <h2 className="text-[14px] font-medium text-[#18181b]">Architecture</h2>
                  <dl className="mt-3 divide-y divide-[#efefec] text-[13px]">
                    {[
                      ['Navigation', getSidebarPreset(kit.config.sidebar).name],
                      ['Cards', getCardPreset(kit.config.card).name],
                      ['Tables', getTablePreset(kit.config.table).name],
                      ['Corners', getControlPreset(kit.config.control).name],
                      ['Density', getDensityPreset(kit.config.density).name],
                      ['Typography', getFontPairing(kit.config.fontPairing).name],
                    ].map(([label, val]) => (
                      <div key={label} className="flex items-center justify-between py-2.5">
                        <dt className="text-[#6e6e73]">{label}</dt>
                        <dd className="font-medium text-[#18181b]">{val}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>

              <div className="space-y-6 lg:col-span-7">
                <section className="rounded-2xl border border-[#e7e7e4] bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[14px] font-medium text-[#18181b]">
                      Dual-mode tokens ({previewMode})
                    </h2>
                    <span className="font-code inline-flex items-center gap-1 text-[11.5px] text-[#6e6e73]">
                      <Check className="h-3.5 w-3.5 text-[#18181b]" />
                      {audit?.passing ? 'WCAG 2.1 AA pass' : 'Contrast warning'}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(
                      [
                        ['Canvas', 'bg'],
                        ['Surface', 'surface'],
                        ['Surface Muted', 'muted'],
                        ['Border', 'border'],
                        ['Primary Ink', 'text'],
                        ['Muted Ink', 'textMuted'],
                        ['Accent', 'accent'],
                        ['Success', 'success'],
                      ] as const
                    ).map(([label, key]) => {
                      const modeColors = kit.config.colors[previewMode];
                      const hex = modeColors[key];
                      const ratio =
                        key === 'text' || key === 'textMuted' || key === 'accent'
                          ? `${contrastRatio(hex, modeColors.surface).toFixed(1)}:1`
                          : null;
                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between rounded-xl border border-[#efefec] bg-[#fafaf9] px-3 py-2"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-5 w-5 rounded-md border border-[#e5e5e2]"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="text-[12.5px] font-medium text-[#18181b]">{label}</span>
                          </div>
                          <span className="font-code text-[11.5px] text-[#6e6e73]">
                            {hex}
                            {ratio ? ` · ${ratio}` : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e7e7e4] bg-white p-5">
                  <h2 className="text-[14px] font-medium text-[#18181b]">
                    Anti-Taste guardrails ({kit.config.bannedRuleIds.length})
                  </h2>
                  <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {ANTI_TASTE_RULES.filter((r) => kit.config.bannedRuleIds.includes(r.id)).map(
                      (rule) => (
                        <li
                          key={rule.id}
                          className="flex items-center gap-2 rounded-lg bg-[#fafaf9] px-3 py-2 text-[12.5px] text-[#18181b]"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                          <span>{rule.label}</span>
                        </li>
                      )
                    )}
                  </ul>
                </section>
              </div>
            </div>
          </>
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
