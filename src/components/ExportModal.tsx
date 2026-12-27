import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileJson2, Link2, X } from 'lucide-react';
import type { TasteConfig } from '../presets';
import {
  compileComponentsMd,
  compileDesignMd,
  compileFormueTokensCss,
  compileInstallTargets,
  compileShadcnTokensCss,
  compileSkillMd,
  diffConfigFromKit,
  SKILL_MAX_LINES,
  type InstallTarget,
} from '../core/compilers';
import {
  FORMUE_SCHEMA_VERSION,
  getEffectiveBannedRuleIds,
  sanitizeSelectedBlocks,
  type DomainSkillAddonV1,
  type TasteKitV1,
} from '../core/schema';
import { encodeConfigToHash } from '../core/urlCodec';
import { buildTasteBundleZip } from '../core/zip';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  config: TasteConfig;
  kitName?: string;
  baseKit?: TasteKitV1 | null;
  addon?: DomainSkillAddonV1 | null;
  isModified?: boolean;
  onPublishKit?: () => void;
}

type ExportTabId = 'skill' | 'design' | 'tokens' | 'install';

const TABS: ReadonlyArray<{ id: ExportTabId; label: string }> = [
  { id: 'skill', label: 'SKILL.md' },
  { id: 'design', label: 'DESIGN.md' },
  { id: 'tokens', label: 'tokens.css' },
  { id: 'install', label: 'Install' },
];

export function ExportModal({
  open,
  onClose,
  config,
  kitName,
  baseKit = null,
  addon = null,
  isModified = false,
  onPublishKit,
}: ExportModalProps) {
  const [tab, setTab] = useState<ExportTabId>('skill');
  const [designFormat, setDesignFormat] = useState<'design' | 'components'>('design');
  const [tokensFormat, setTokensFormat] = useState<'tailwind-v4' | 'shadcn'>('tailwind-v4');
  const [showDiff, setShowDiff] = useState(false);
  const [agentId, setAgentId] = useState<InstallTarget['id']>('claude-antigravity');
  const [copied, setCopied] = useState(false);
  const [linkNotice, setLinkNotice] = useState<string | null>(null);
  const [linkNoticeFading, setLinkNoticeFading] = useState(false);

  const prevFocusRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setTab('skill');
      setDesignFormat('design');
      setTokensFormat('tailwind-v4');
      setShowDiff(false);
      setCopied(false);
      setLinkNotice(null);
      setLinkNoticeFading(false);
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) {
        e.preventDefault();
        setTab(TABS[idx].id);
        setCopied(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : undefined;
  const skill = useMemo(() => compileSkillMd(config, { kitName, addon }), [config, kitName, addon]);
  const design = useMemo(
    () => compileDesignMd(config, { kitName, addon, siteOrigin }),
    [config, kitName, addon, siteOrigin]
  );
  const componentsMd = useMemo(
    () => compileComponentsMd(config, { kitName, addon }),
    [config, kitName, addon]
  );
  const selectedBlockCount = useMemo(
    () => sanitizeSelectedBlocks(config.selectedBlocks).length,
    [config.selectedBlocks]
  );
  const tokensCss = useMemo(() => compileFormueTokensCss(config), [config]);
  const shadcnCss = useMemo(() => compileShadcnTokensCss(config), [config]);
  const diffs = useMemo(
    () => (isModified && baseKit ? diffConfigFromKit(config, baseKit) : []),
    [isModified, baseKit, config]
  );
  const installTargets = useMemo(
    () => compileInstallTargets(config, { kitName, addon }),
    [config, kitName, addon]
  );

  const activeTarget = useMemo(
    () => installTargets.find((t) => t.id === agentId) ?? installTargets[0],
    [installTargets, agentId]
  );

  const skillLineCount = useMemo(() => skill.trimEnd().split('\n').length, [skill]);

  if (!open) return null;

  const activeContent = (() => {
    if (tab === 'skill') return skill;
    if (tab === 'design') return designFormat === 'components' ? componentsMd : design;
    if (tab === 'tokens') return tokensFormat === 'shadcn' ? shadcnCss : tokensCss;
    return activeTarget.content;
  })();

  const subBarFilename = (() => {
    if (tab === 'skill') return 'SKILL.md';
    if (tab === 'design') return designFormat === 'components' ? 'COMPONENTS.md' : 'DESIGN.md';
    if (tab === 'tokens') return tokensFormat === 'shadcn' ? 'shadcn-tokens.css' : 'formue-tokens.css';
    return activeTarget.targetPath;
  })();

  const subBarMeta = (() => {
    if (tab === 'skill') return `${skillLineCount} / ${SKILL_MAX_LINES} lines`;
    if (tab === 'design') {
      return designFormat === 'components'
        ? `${selectedBlockCount} selected block(s)`
        : 'Light & Dark hex + WCAG 2.1';
    }
    if (tab === 'tokens') {
      if (config.importedMode) return 'Existing-App Mode · colors omitted';
      return tokensFormat === 'shadcn' ? 'shadcn/ui :root & .dark' : 'Tailwind v4 @theme inline';
    }
    return activeTarget.alternatePath ? `or ${activeTarget.alternatePath}` : 'Non-destructive setup';
  })();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadZip = () => {
    const zipBytes = buildTasteBundleZip(config, { kitName, addon, siteOrigin });
    const blob = new Blob([zipBytes.buffer as ArrayBuffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const slug = config.activeKitSlug ?? config.paletteId ?? 'formue';
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-formue.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportKitJson = () => {
    const slug = config.activeKitSlug ?? config.paletteId ?? 'custom-kit';
    const kitPayload: TasteKitV1 = {
      schema: FORMUE_SCHEMA_VERSION,
      slug,
      name: kitName ?? 'Custom Kit',
      summary: 'Calibrated starter kit exported from the formue workbench.',
      author: 'your-github-handle',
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
    const json = `${JSON.stringify(kitPayload, null, 2)}\n`;
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}${encodeConfigToHash(config)}`;
    const hasCustomBans = config.customBans.length > 0;
    const msg = hasCustomBans
      ? 'Link copied (local custom bans omitted for safety).'
      : 'Shareable workbench link copied.';
    const duration = hasCustomBans ? 4000 : 3200;

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard blocked
    }

    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    setLinkNoticeFading(false);
    setLinkNotice(msg);

    noticeTimerRef.current = window.setTimeout(() => {
      setLinkNoticeFading(true);
      fadeTimerRef.current = window.setTimeout(() => {
        setLinkNotice(null);
        setLinkNoticeFading(false);
      }, 120);
    }, duration);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export design taste"
    >
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="sheet-enter relative z-10 flex max-h-[86dvh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border border-[#e5e5e2] bg-white shadow-[0_24px_60px_-20px_rgba(24,24,27,0.22)]">
        {/* Top Row: Compact 4-Tab Track + Close (0px overflow at 360px 360px mobile) */}
        <div className="flex items-center justify-between gap-1.5 border-b border-[#efefec] px-2.5 py-2.5 sm:gap-2 sm:px-5 sm:py-3">
          <div
            role="tablist"
            aria-label="Export format"
            className="inline-flex min-w-0 max-w-full items-center overflow-x-auto rounded-[9px] bg-[#f2f2f0] p-0.5"
          >
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(t.id);
                    setCopied(false);
                  }}
                  className={`font-code min-h-[32px] sm:min-h-0 rounded-[7px] px-1.5 py-1 text-[10.5px] sm:px-2.5 sm:text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                      : 'text-[#6e6e73] hover:text-[#18181b]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="pressable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 32px Quiet Metadata Sub-Bar */}
        <div className="flex shrink-0 min-h-[32px] flex-wrap items-center justify-between gap-2 border-b border-[#efefec] bg-[#fafaf9] px-4 py-1.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-code text-[11.5px] font-medium text-[#18181b]">
              {subBarFilename}
            </span>
            {diffs.length > 0 && kitName && (
              <button
                type="button"
                onClick={() => setShowDiff((v) => !v)}
                aria-expanded={showDiff}
                className="font-code rounded-md border border-[#e5e5e2] bg-white px-1.5 py-0.5 text-[10.5px] text-[#63636b] hover:text-[#18181b] cursor-pointer"
              >
                {diffs.length} {diffs.length === 1 ? 'change' : 'changes'} from {kitName}
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {tab === 'design' && selectedBlockCount > 0 && (
              <div className="inline-flex rounded-[7px] bg-[#efefec] p-0.5 text-[11px]">
                {(
                  [
                    { id: 'design', label: 'DESIGN.md' },
                    { id: 'components', label: `COMPONENTS.md (${selectedBlockCount})` },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => {
                      setDesignFormat(fmt.id);
                      setCopied(false);
                    }}
                    className={`min-h-[28px] sm:min-h-[24px] rounded-[5px] px-2.5 py-1 sm:py-0.5 font-medium cursor-pointer ${
                      designFormat === fmt.id
                        ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                        : 'text-[#6e6e73] hover:text-[#18181b]'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            )}
            {tab === 'tokens' && (
              <div className="inline-flex rounded-[7px] bg-[#efefec] p-0.5 text-[11px]">
                {(
                  [
                    { id: 'tailwind-v4', label: 'Tailwind v4' },
                    { id: 'shadcn', label: 'shadcn/ui' },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => {
                      setTokensFormat(fmt.id);
                      setCopied(false);
                    }}
                    className={`min-h-[28px] sm:min-h-[24px] rounded-[5px] px-2.5 py-1 sm:py-0.5 font-medium cursor-pointer ${
                      tokensFormat === fmt.id
                        ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                        : 'text-[#6e6e73] hover:text-[#18181b]'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            )}
            <span className="font-code text-[11px] text-[#6e6e73]">{subBarMeta}</span>
          </div>
        </div>

        {/* Optional Base-Kit Diff Breakdown */}
        {showDiff && diffs.length > 0 && (
          <div
            data-testid="export-diff-panel"
            className="disclosure-enter border-b border-[#efefec] bg-white px-4 py-2.5 sm:px-5"
          >
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {diffs.map((d) => (
                <div
                  key={d.label}
                  className="font-code flex items-center justify-between gap-2 rounded-md bg-[#fafaf9] px-2.5 py-1 text-[11px]"
                >
                  <span className="text-[#6e6e73]">{d.label}</span>
                  <span className="truncate text-[#18181b]">
                    {d.before} → {d.after}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Existing-App Mode explicit notice on tokens.css */}
        {tab === 'tokens' && config.importedMode && (
          <div className="border-b border-[#efefec] bg-[#f5f5f4] px-4 py-2 text-[12px] text-[#63636b] sm:px-5">
            Color tokens omitted — your existing globals.css stays the source of truth.
          </div>
        )}

        {/* Body Viewport */}
        <div className="flex-1 overflow-auto bg-[#fafaf9] p-4 sm:p-5">
          {tab === 'install' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {installTargets.map((target) => {
                  const active = target.id === activeTarget.id;
                  return (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => {
                        setAgentId(target.id);
                        setCopied(false);
                      }}
                      className={`rounded-full px-3 py-1 text-[12px] font-medium cursor-pointer ${
                        active
                          ? 'bg-[#18181b] text-white'
                          : 'bg-[#f2f2f0] text-[#63636b] hover:text-[#18181b]'
                      }`}
                    >
                      {target.label}
                    </button>
                  );
                })}
              </div>

              <ol className="space-y-2 border-y border-[#eaeae7] py-3 text-[13px] leading-[1.55] text-[#18181b] list-decimal pl-4">
                {activeTarget.steps.map((step, i) => (
                  <li key={i} className="pl-1">
                    {step}
                  </li>
                ))}
              </ol>

              <pre className="font-code whitespace-pre-wrap break-words text-[12px] leading-relaxed text-[#27272a]">
                <code>{activeTarget.content}</code>
              </pre>
            </div>
          ) : (
            <pre className="font-code whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[12px] leading-relaxed text-[#27272a]">
              <code>{activeContent}</code>
            </pre>
          )}
        </div>

        {/* Inline Copy-Link Safety Toast */}
        {linkNotice && (
          <div
            role="status"
            aria-live="polite"
            className={`border-t border-[#efefec] bg-[#f5f5f4] px-4 py-2 text-[12px] text-[#18181b] sm:px-5 ${
              linkNoticeFading ? 'toast-exit' : 'disclosure-enter'
            }`}
          >
            {linkNotice}
          </div>
        )}

        {/* Footer: Wrapping Secondary Group Left + Crisp Short Primary Copy Right */}
        <div className="flex flex-col gap-2.5 border-t border-[#efefec] bg-white px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-2.5 text-[12px] font-medium text-[#18181b] hover:bg-[#f5f5f4] sm:px-3 sm:text-[12.5px] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#6e6e73]" />
              <span>Download .zip</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-2.5 text-[12px] font-medium text-[#18181b] hover:bg-[#f5f5f4] sm:px-3 sm:text-[12.5px] cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5 text-[#6e6e73]" />
              <span>Copy Link</span>
            </button>
            <button
              type="button"
              onClick={handleExportKitJson}
              title="Download canonical formue/v1 kit JSON for PR submission"
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-2.5 text-[12px] font-medium text-[#18181b] hover:bg-[#f5f5f4] sm:px-3 sm:text-[12.5px] cursor-pointer"
            >
              <FileJson2 className="h-3.5 w-3.5 text-[#6e6e73]" />
              <span>Kit JSON</span>
            </button>
            {onPublishKit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPublishKit();
                }}
                className="pressable inline-flex h-9 items-center rounded-lg px-2 text-[12px] font-medium text-[#6e6e73] hover:text-[#18181b] sm:px-2.5 sm:text-[12.5px] cursor-pointer"
              >
                Publish kit →
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="pressable inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] sm:w-auto cursor-pointer"
          >
            {copied ? (
              <span className="disclosure-enter inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" />
                Copied
              </span>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
