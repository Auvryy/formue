import { useMemo, useState } from 'react';
import { AlertTriangle, Check, Download, SlidersHorizontal } from 'lucide-react';
import type { TasteConfig } from '../presets';
import { auditPaletteContrast } from '../core/color';
import { compileSkillMd, SKILL_MAX_LINES } from '../core/compilers';
import {
  checkKitDuplicates,
  FORMUE_ADDON_SCHEMA_VERSION,
  FORMUE_SCHEMA_VERSION,
  getEffectiveBannedRuleIds,
  MAX_ADDON_RULES,
  validateDomainAddon,
  type DomainSkillAddonV1,
  type TasteKitV1,
} from '../core/schema';
import { STARTER_KITS } from '../registry/loadKits';
import {
  IS_V2_API_ENABLED,
  submitCommunityKit,
  submitDomainAddon,
  type LiveUser,
} from '../utils/api';
import { AppHeader } from './AppHeader';
import { KitMiniature } from './KitMiniature';
import { SiteFooter } from './SiteFooter';

interface SubmitPageProps {
  config: TasteConfig;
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
}

type SubmitLane = 'kit' | 'addon';

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function SubmitPage({
  config,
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
}: SubmitPageProps) {
  const baseKit = useMemo(
    () => STARTER_KITS.find((k) => k.slug === config.activeKitSlug) ?? null,
    [config.activeKitSlug]
  );
  const [lane, setLane] = useState<SubmitLane>('kit');
  const [name, setName] = useState(() => (baseKit ? `${baseKit.name} Remix` : 'Studio Graphite'));
  const [slug, setSlug] = useState(() => (baseKit ? `${baseKit.slug}-remix` : 'studio-graphite'));
  const [summary, setSummary] = useState(
    'Calibrated application workspace built from the formue workbench.'
  );
  const [addonRules, setAddonRules] = useState(
    'Right-align numeric table columns with tabular-nums.\nKeep sticky table headers opaque using bg-surface.'
  );
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const candidateKit = useMemo<TasteKitV1>(() => {
    return {
      schema: FORMUE_SCHEMA_VERSION,
      slug: slug || 'custom-kit',
      name: name.trim() || 'Untitled Kit',
      summary: summary.trim() || 'Calibrated starter kit.',
      author: user?.handle ?? 'contributor',
      license: 'CC0-1.0',
      forkedFrom: config.activeKitSlug,
      config: {
        sidebar: config.sidebar,
        card: config.card,
        table: config.table,
        control: config.control,
        density: config.density,
        fontPairing: config.fontPairing,
        paletteId: config.paletteId,
        colors: config.colors,
        defaultPreviewMode: config.previewMode,
        bannedRuleIds: getEffectiveBannedRuleIds(config),
      },
    };
  }, [config, name, slug, summary, user]);

  const candidateAddon = useMemo<DomainSkillAddonV1>(() => {
    const rules = addonRules
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    return {
      schema: FORMUE_ADDON_SCHEMA_VERSION,
      slug: slug || 'custom-addon',
      name: name.trim() || 'Untitled Addon',
      summary: summary.trim() || 'Domain add-on rules.',
      author: user?.handle ?? 'contributor',
      license: 'CC0-1.0',
      rules,
    };
  }, [addonRules, name, slug, summary, user]);

  const wcagAudit = useMemo(() => auditPaletteContrast(config.colors), [config.colors]);
  const dedupAudit = useMemo(
    () => checkKitDuplicates(candidateKit, STARTER_KITS),
    [candidateKit]
  );
  const addonAudit = useMemo(() => validateDomainAddon(candidateAddon), [candidateAddon]);
  const skillLines = useMemo(
    () =>
      compileSkillMd(config, {
        kitName: candidateKit.name,
        addon: lane === 'addon' && addonAudit.ok ? addonAudit.value : null,
      })
        .trimEnd()
        .split('\n').length,
    [config, candidateKit.name, lane, addonAudit]
  );

  const handleDownloadJson = () => {
    const payload = lane === 'addon' ? candidateAddon : candidateKit;
    const json = `${JSON.stringify(payload, null, 2)}\n`;
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payload.slug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b]">
      <AppHeader
        activeView="submit"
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
        <div className="border-b border-[#e7e7e4] pb-5">
          <h1 className="font-wordmark text-[30px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[38px]">
            Submit to registry
          </h1>
          <p className="mt-1.5 max-w-2xl text-[14.5px] leading-[1.55] text-[#63636b]">
            Share your calibrated workbench setup as a starter kit (CC0-1.0) or propose a domain add-on for human review.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#e7e7e4] bg-white">
              <KitMiniature kit={candidateKit} />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-medium text-[#18181b]">
                    {candidateKit.name}
                  </span>
                  <span className="font-code text-[11px] text-[#6e6e73]">
                    {config.previewMode === 'dark' ? 'Dark' : 'Light'}
                  </span>
                </div>
                <p className="mt-1 break-words [overflow-wrap:anywhere] text-[13px] leading-[1.5] text-[#63636b]">
                  {candidateKit.summary}
                </p>
                <button
                  type="button"
                  onClick={onGoWorkbench}
                  className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Adjust tokens in workbench</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e7e7e4] bg-white p-4">
              <div className="text-[12.5px] font-medium text-[#18181b]">Automated checks</div>
              <ul className="mt-2.5 divide-y divide-[#efefec] text-[12.5px]">
                {(lane === 'kit'
                  ? [
                      {
                        label: 'Dual-mode WCAG 2.1 AA',
                        pass: wcagAudit.passing,
                        detail: wcagAudit.passing
                          ? 'Pass'
                          : `${wcagAudit.failures.length} failing pair(s)`,
                      },
                      {
                        label: 'OKLab ΔE uniqueness',
                        pass: dedupAudit.ok,
                        detail: dedupAudit.ok ? 'Distinct' : 'Near existing kit',
                      },
                      {
                        label: 'SKILL.md budget',
                        pass: skillLines <= SKILL_MAX_LINES,
                        detail: `${skillLines} / ${SKILL_MAX_LINES} lines`,
                      },
                      {
                        label: 'License',
                        pass: true,
                        detail: 'CC0-1.0',
                      },
                    ]
                  : [
                      {
                        label: 'Domain rule count',
                        pass:
                          candidateAddon.rules.length >= 1 &&
                          candidateAddon.rules.length <= MAX_ADDON_RULES,
                        detail: `${candidateAddon.rules.length} / ${MAX_ADDON_RULES} rules`,
                      },
                      {
                        label: 'Schema & zero-hex check',
                        pass: addonAudit.ok,
                        detail: addonAudit.ok ? 'Valid' : 'Fix rule format',
                      },
                      {
                        label: 'SKILL.md budget',
                        pass: skillLines <= SKILL_MAX_LINES,
                        detail: `${skillLines} / ${SKILL_MAX_LINES} lines`,
                      },
                      {
                        label: 'Review lane',
                        pass: true,
                        detail: 'Human PR · CC0-1.0',
                      },
                    ]
                ).map((c) => (
                  <li key={c.label} className="flex items-center justify-between py-2">
                    <span className="flex items-center gap-2 text-[#18181b]">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full ${
                          c.pass
                            ? 'bg-[#18181b] text-white'
                            : 'bg-[#f5f5f4] text-[#b45309] border border-[#e5e5e2]'
                        }`}
                      >
                        {c.pass ? (
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        ) : (
                          <AlertTriangle className="h-2.5 w-2.5 stroke-[2.5]" />
                        )}
                      </span>
                      {c.label}
                    </span>
                    <span className="font-code text-[11px] text-[#6e6e73]">{c.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e7e7e4] bg-white p-6 lg:col-span-7">
            <div className="mb-5 inline-flex rounded-[9px] bg-[#f2f2f0] p-0.5 text-[12.5px]">
              <button
                type="button"
                onClick={() => {
                  setLane('kit');
                  setPreviewNotice(null);
                }}
                className={`rounded-[7px] px-3 py-1.5 font-medium cursor-pointer ${
                  lane === 'kit'
                    ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                    : 'text-[#6e6e73] hover:text-[#18181b]'
                }`}
              >
                Taste kit (formue/v1)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLane('addon');
                  setPreviewNotice(null);
                }}
                className={`rounded-[7px] px-3 py-1.5 font-medium cursor-pointer ${
                  lane === 'addon'
                    ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                    : 'text-[#6e6e73] hover:text-[#18181b]'
                }`}
              >
                Domain add-on (PR review)
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!user) {
                  onOpenAuth();
                  return;
                }
                if (lane === 'kit' && IS_V2_API_ENABLED && user.isLiveSession) {
                  setSubmitting(true);
                  setPreviewNotice(null);
                  const res = await submitCommunityKit(candidateKit);
                  setSubmitting(false);
                  if (res.ok) {
                    setPreviewNotice(
                      `Published "${candidateKit.name}" (${candidateKit.slug}) to the community registry.`
                    );
                  } else {
                    setPreviewNotice(res.error || 'Submission failed.');
                  }
                  return;
                }
                if (lane === 'addon' && IS_V2_API_ENABLED && user.isLiveSession) {
                  setSubmitting(true);
                  setPreviewNotice(null);
                  const rules = addonRules
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean);
                  const res = await submitDomainAddon({
                    schema: FORMUE_ADDON_SCHEMA_VERSION,
                    slug: slug || 'custom-addon',
                    name: name.trim() || 'Untitled Addon',
                    summary: summary.trim() || 'Domain add-on rules.',
                    author: user.handle,
                    license: 'CC0-1.0',
                    rules,
                  });
                  setSubmitting(false);
                  setPreviewNotice(
                    res.ok
                      ? res.message || `Queued "${slug}" for human security review.`
                      : res.error || 'Add-on submission failed.'
                  );
                  return;
                }
                setPreviewNotice(
                  lane === 'kit'
                    ? 'Download the kit JSON below and open a PR in registry/kits/ (or connect the live community registry API for instant web publishing).'
                    : 'Natural-language domain add-ons always open a human-reviewed PR against registry/addons/.'
                );
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="submit-kit-name"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#18181b]"
                  >
                    {lane === 'kit' ? 'Kit name' : 'Add-on name'}
                  </label>
                  <input
                    id="submit-kit-name"
                    type="text"
                    maxLength={48}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSlug(slugifyName(e.target.value));
                    }}
                    className="h-9 w-full rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-3 text-[13px] text-[#18181b] focus:border-[#18181b] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="submit-kit-slug"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#18181b]"
                  >
                    Slug
                  </label>
                  <input
                    id="submit-kit-slug"
                    type="text"
                    maxLength={48}
                    value={slug}
                    onChange={(e) => setSlug(slugifyName(e.target.value))}
                    className="font-code h-9 w-full rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-3 text-[12.5px] text-[#18181b] focus:border-[#18181b] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="submit-kit-summary"
                    className="text-[12.5px] font-medium text-[#18181b]"
                  >
                    Summary
                  </label>
                  <span className="font-code text-[11px] text-[#6e6e73]">
                    {summary.length} / 120
                  </span>
                </div>
                <input
                  id="submit-kit-summary"
                  type="text"
                  maxLength={120}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-3 text-[13px] text-[#18181b] focus:border-[#18181b] focus:bg-white focus:outline-none"
                />
              </div>

              {lane === 'addon' && (
                <div>
                  <label
                    htmlFor="submit-addon-rules"
                    className="mb-1.5 block text-[12.5px] font-medium text-[#18181b]"
                  >
                    Domain rules (up to 6 single lines, 100 chars each, zero hex literals)
                  </label>
                  <textarea
                    id="submit-addon-rules"
                    rows={4}
                    value={addonRules}
                    onChange={(e) => setAddonRules(e.target.value)}
                    className="font-code w-full resize-none rounded-lg border border-[#e5e5e2] bg-[#fafaf9] p-3 text-[12px] leading-relaxed text-[#18181b] focus:border-[#18181b] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {config.customBans.length > 0 && lane === 'kit' && (
                <div className="rounded-lg border border-[#eaeae7] bg-[#fafaf9] px-3 py-2 text-[12px] text-[#63636b]">
                  Your {config.customBans.length} local custom ban(s) stay private on your device and are omitted from closed-vocabulary kit submissions.
                </div>
              )}

              {previewNotice && (
                <div
                  role="status"
                  className="disclosure-enter rounded-lg border border-[#e5e5e2] bg-[#f5f5f4] px-3.5 py-2.5 text-[12.5px] text-[#18181b]"
                >
                  {previewNotice}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#efefec] pt-4">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-3.5 text-[12.5px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#6e6e73]" />
                  <span>{lane === 'addon' ? 'Download add-on JSON' : 'Download kit JSON'}</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="pressable inline-flex h-9 items-center rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? 'Publishing…'
                    : user
                      ? lane === 'kit'
                        ? 'Publish kit'
                        : 'Request PR review'
                      : 'Sign in with GitHub to publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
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
