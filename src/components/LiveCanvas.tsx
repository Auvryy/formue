import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  Check,
  LayoutGrid,
  Monitor,
  Moon,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import {
  BLOCK_VARIANTS,
  getCardPreset,
  getControlPreset,
  getDensityPreset,
  getFontPairing,
  type DualModeColors,
  type TasteConfig,
} from '../presets';
import { getReadableOn } from '../core/color';
import { sanitizeSelectedBlocks } from '../core/schema';
import { WcagPopover } from './WcagPopover';

const BlockCatalogView = lazy(() =>
  import('./BlockCatalogView').then((m) => ({ default: m.BlockCatalogView }))
);

interface LiveCanvasProps {
  config: TasteConfig;
  initialScreen?: CanvasScreen;
  onToggleMode: (mode: 'light' | 'dark') => void;
  onApplyColors: (colors: DualModeColors) => void;
  onToggleBlock: (blockId: string) => void;
  onOpenSpecBag: () => void;
}

export type CanvasScreen = 'overview' | 'table' | 'settings' | 'components' | 'blocks';
type FrameViewport = 'desktop' | 'mobile';

const ITEMS = [
  { name: 'Nordic Pay', stage: 'Contract review', amount: '$24,000', value: 24000, due: 'Today', status: 'Active' as const },
  { name: 'Linear Ops', stage: 'Proposal sent', amount: '$18,500', value: 18500, due: 'Thu', status: 'Active' as const },
  { name: 'Kestrel Cloud', stage: 'Security audit', amount: '$14,200', value: 14200, due: 'Fri', status: 'Review' as const },
  { name: 'Sora Studio', stage: 'Renewal queued', amount: '$9,400', value: 9400, due: 'Mon', status: 'Paused' as const },
];

type TableStatusFilter = 'All' | 'Active' | 'Review' | 'Paused';

export function LiveCanvas({
  config,
  initialScreen,
  onToggleMode,
  onApplyColors,
  onToggleBlock,
  onOpenSpecBag,
}: LiveCanvasProps) {
  const [screen, setScreen] = useState<CanvasScreen>(initialScreen ?? 'overview');
  const selectedBlocks = useMemo(
    () => sanitizeSelectedBlocks(config.selectedBlocks),
    [config.selectedBlocks]
  );

  useEffect(() => {
    if (initialScreen) setScreen(initialScreen);
  }, [initialScreen]);
  const [frameViewport, setFrameViewport] = useState<FrameViewport>('desktop');
  const [tableStatusFilter, setTableStatusFilter] = useState<TableStatusFilter>('All');
  const [tableSortDesc, setTableSortDesc] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [archiveTarget, setArchiveTarget] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastFading, setToastFading] = useState(false);

  const modalTriggerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastFadeTimerRef = useRef<number | null>(null);
  const toastPausedRef = useRef(false);

  const colors = config.colors[config.previewMode];
  const accentFg = getReadableOn(colors.accent);
  const card = getCardPreset(config.card);
  const control = getControlPreset(config.control);
  const density = getDensityPreset(config.density);
  const fonts = getFontPairing(config.fontPairing);
  const isDark = config.previewMode === 'dark';

  const clearToastTimers = () => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (toastFadeTimerRef.current) {
      window.clearTimeout(toastFadeTimerRef.current);
      toastFadeTimerRef.current = null;
    }
  };

  const scheduleToastExit = (ms = 3200) => {
    clearToastTimers();
    toastTimerRef.current = window.setTimeout(() => {
      if (toastPausedRef.current) return;
      setToastFading(true);
      toastFadeTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
        setToastFading(false);
      }, 120);
    }, ms);
  };

  const showToast = (msg: string) => {
    setToastFading(false);
    setToastMessage(msg);
    scheduleToastExit(3200);
  };

  const dismissToastNow = () => {
    clearToastTimers();
    setToastMessage(null);
    setToastFading(false);
  };

  const openArchiveModal = (accountName: string, triggerEl: HTMLElement | null) => {
    modalTriggerRef.current = triggerEl;
    setArchiveTarget(accountName);
  };

  const closeArchiveModal = () => {
    setArchiveTarget(null);
    if (modalTriggerRef.current) {
      modalTriggerRef.current.focus();
      modalTriggerRef.current = null;
    }
  };

  useEffect(() => {
    if (!archiveTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeArchiveModal();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [archiveTarget]);

  useEffect(() => {
    return () => clearToastTimers();
  }, []);

  const pvVars = useMemo(() => {
    const btnRadius =
      control.buttonRadiusPx === 9999 ? '9999px' : `${control.buttonRadiusPx}px`;
    const navRadius =
      control.buttonRadiusPx === 9999 ? '9999px' : `${Math.min(control.buttonRadiusPx, 8)}px`;
    const cardShadow =
      card.id === 'soft-elevated'
        ? isDark
          ? '0 8px 24px -10px rgba(0, 0, 0, 0.45)'
          : '0 6px 20px -10px rgba(24, 24, 27, 0.09)'
        : 'none';

    return {
      '--pv-bg': colors.bg,
      '--pv-surface': colors.surface,
      '--pv-muted': colors.muted,
      '--pv-border': colors.border,
      '--pv-text': colors.text,
      '--pv-text-muted': colors.textMuted,
      '--pv-accent': colors.accent,
      '--pv-accent-fg': accentFg,
      '--pv-success': colors.success,
      '--pv-warning': colors.warning,
      '--pv-danger': colors.danger,
      '--pv-font-heading': fonts.headingCss,
      '--pv-font-body': fonts.bodyCss,
      '--pv-font-mono': fonts.monoCss,
      '--pv-heading-tracking': fonts.headingTracking,
      '--pv-card-radius': `${card.radiusPx}px`,
      '--pv-card-row-radius': `${Math.max(6, card.radiusPx)}px`,
      '--pv-sidebar-radius': `${Math.max(10, card.radiusPx)}px`,
      '--pv-btn-radius': btnRadius,
      '--pv-nav-radius': navRadius,
      '--pv-input-radius': `${control.inputRadiusPx}px`,
      '--pv-badge-radius': `${control.badgeRadiusPx}px`,
      '--pv-brand-radius': `${Math.min(control.inputRadiusPx, 6)}px`,
      '--pv-avatar-radius': `${Math.min(control.inputRadiusPx, 8)}px`,
      '--pv-card-pad': `${density.cardPaddingPx}px`,
      '--pv-card-pad-sm': `${Math.max(12, density.cardPaddingPx - 4)}px`,
      '--pv-section-gap': `${density.sectionGapPx + 4}px`,
      '--pv-container-pad': `${density.containerPaddingPx + 4}px`,
      '--pv-row-height': `${density.rowHeightPx}px`,
      '--pv-control-height': `${density.controlHeightPx}px`,
      '--pv-card-shadow': cardShadow,
      '--pv-frame-border': isDark ? '#26262c' : '#e5e5e2',
      '--pv-frame-shadow': isDark
        ? '0 24px 60px -24px rgba(0, 0, 0, 0.45)'
        : '0 20px 50px -28px rgba(24, 24, 27, 0.14), 0 1px 3px rgba(24, 24, 27, 0.03)',
    } as CSSProperties;
  }, [colors, accentFg, card, control, density, fonts, isDark]);

  const navItems: Array<{
    id: CanvasScreen;
    label: string;
    icon: typeof LayoutGrid;
    count?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'table', label: 'Records', icon: Table2, count: 4 },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'components', label: 'Tokens', icon: SlidersHorizontal },
    { id: 'blocks', label: 'Blocks', icon: ShoppingBag, count: selectedBlocks.length || undefined },
  ];

  const filteredTableItems = useMemo(() => {
    const rows =
      tableStatusFilter === 'All'
        ? ITEMS
        : ITEMS.filter((item) => item.status === tableStatusFilter);
    return [...rows].sort((a, b) => (tableSortDesc ? b.value - a.value : a.value - b.value));
  }, [tableStatusFilter, tableSortDesc]);

  const isIconRail = config.sidebar === 'compact-icon';
  const isTopbarOnly = config.sidebar === 'topbar-only';
  const isMobileFrame = frameViewport === 'mobile';

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      {/* Full-Width Anchored Studio Canvas Sub-Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[#e7e7e4] bg-[#fafaf9] px-3 sm:px-5">
        <div
          role="tablist"
          aria-label="Preview screens"
          className="inline-flex items-center rounded-[9px] bg-[#efefec] p-0.5"
        >
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'table', label: 'Table' },
              { id: 'settings', label: 'Settings' },
              { id: 'components', label: 'Tokens' },
              { id: 'blocks', label: 'Blocks' },
            ] as const
          ).map((v) => {
            const active = screen === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScreen(v.id)}
                className={`inline-flex items-center gap-1 rounded-[7px] px-2 py-1 text-[11.5px] sm:px-3 sm:text-[12.5px] font-medium cursor-pointer ${
                  active
                    ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                    : 'text-[#6e6e73] hover:text-[#18181b]'
                }`}
              >
                <span>{v.label}</span>
                {v.id === 'blocks' && selectedBlocks.length > 0 && (
                  <span className="font-code rounded-full bg-[#18181b] px-1.5 text-[10px] leading-[15px] text-white">
                    {selectedBlocks.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Center Viewport Width Switcher (Desktop | Mobile device preview) */}
        <div
          aria-label="Preview viewport width"
          className="hidden md:inline-flex items-center rounded-[9px] bg-[#efefec] p-0.5"
        >
          <button
            type="button"
            aria-pressed={frameViewport === 'desktop'}
            onClick={() => setFrameViewport('desktop')}
            title="Desktop viewport"
            className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
              frameViewport === 'desktop'
                ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                : 'text-[#6e6e73] hover:text-[#18181b]'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            aria-pressed={frameViewport === 'mobile'}
            onClick={() => setFrameViewport('mobile')}
            title="Mobile 390px viewport"
            className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
              frameViewport === 'mobile'
                ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                : 'text-[#6e6e73] hover:text-[#18181b]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobile</span>
          </button>
        </div>

        {/* Right: WCAG Auto-Fix Popover + Light/Dark Preview Mode */}
        <div className="flex shrink-0 items-center gap-1.5">
          <WcagPopover colors={config.colors} onApplyColors={onApplyColors} />

          <button
            type="button"
            aria-label={
              config.previewMode === 'light'
                ? 'Switch preview to dark mode'
                : 'Switch preview to light mode'
            }
            onClick={() => onToggleMode(config.previewMode === 'light' ? 'dark' : 'light')}
            className="pressable inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#e5e5e2] bg-white px-2.5 text-[12px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
          >
            {config.previewMode === 'light' ? (
              <>
                <Sun className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                <span className="hidden sm:inline">Light preview</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
                <span className="hidden sm:inline">Dark preview</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Architectural Studio Stage */}
      <div className="studio-stage flex flex-1 items-start justify-center p-3 sm:p-6 lg:p-8">
        <div
          className={`flex w-full items-start ${
            isMobileFrame ? 'max-w-[390px]' : 'max-w-[980px]'
          }`}
        >
          <div
            className="pv-root relative flex w-full overflow-hidden rounded-2xl"
            data-pv-card={config.card}
            data-pv-table={config.table}
            style={pvVars}
          >
            {/* Preview Navigation Sidebar (hidden when Mobile frame or Topbar-only) */}
            {!isTopbarOnly && !isMobileFrame && (
              <div
                data-pv-sidebar={config.sidebar}
                className="pv-sidebar hidden md:flex shrink-0 flex-col justify-between"
              >
                <div>
                  <div
                    className={`mb-5 flex items-center ${
                      isIconRail ? 'justify-center' : 'justify-between px-1.5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
                        A
                      </span>
                      {!isIconRail && (
                        <span className="pv-heading text-[15px] font-semibold">Atelier</span>
                      )}
                    </div>
                    {!isIconRail && <Search className="pv-muted-text h-3.5 w-3.5" />}
                  </div>

                  <nav className="space-y-1">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active = screen === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={isIconRail ? item.label : undefined}
                          title={isIconRail ? item.label : undefined}
                          data-active={active}
                          onClick={() => setScreen(item.id)}
                          className={`pv-nav-item flex w-full items-center ${
                            isIconRail ? 'justify-center' : 'justify-between px-2.5'
                          } py-2 text-[13px] cursor-pointer`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4 stroke-[1.7]" />
                            {!isIconRail && item.label}
                          </span>
                          {!isIconRail && item.count !== undefined && (
                            <span className="pv-mono pv-muted-text text-[11px]">{item.count}</span>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div
                  className={`pv-sidebar-footer flex items-center ${
                    isIconRail ? 'justify-center' : 'gap-2.5 px-1.5'
                  } pt-4`}
                >
                  <span className="pv-avatar flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-medium">
                    RL
                  </span>
                  {!isIconRail && (
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-medium">Rose Li</div>
                      <div className="pv-muted-text truncate text-[11px]">Product lead</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Main Preview Workspace */}
            <div className="flex min-w-0 flex-1 flex-col">
              {(isTopbarOnly || isMobileFrame) && (
                <div className="pv-topbar flex h-14 items-center justify-between px-4 sm:px-6">
                  <div className="flex items-center gap-4 sm:gap-6">
                    <span className="pv-heading text-[15px] font-semibold">Atelier</span>
                    <nav className="flex items-center gap-1">
                      {navItems.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          data-active={screen === item.id}
                          onClick={() => setScreen(item.id)}
                          className="pv-nav-item px-2 py-1 text-[12.5px] cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </nav>
                  </div>
                  {!isMobileFrame && (
                    <span className="pv-muted-text hidden sm:inline text-[12px]">Rose Li</span>
                  )}
                </div>
              )}

              <div className="pv-workspace flex-1">
                {screen === 'overview' && (
                  <div className="pv-stack">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="pv-heading text-[22px] font-semibold leading-[1.2]">
                          Workspace Overview
                        </h1>
                        <p className="pv-muted-text mt-1 text-[13.5px]">
                          Common dashboard metrics, search bar, and recent records using your live tokens.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setScreen('blocks')}
                          className="pv-btn-secondary pressable"
                        >
                          <span>Browse {BLOCK_VARIANTS.length} blocks</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setScreen('settings')}
                          className="pv-btn-primary pressable"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>New record</span>
                        </button>
                      </div>
                    </div>

                    {/* Quick Search Bar */}
                    <button
                      type="button"
                      onClick={() => setScreen('table')}
                      className="pv-input flex items-center justify-between gap-2 text-left text-[13px] cursor-pointer"
                    >
                      <span className="pv-muted-text flex items-center gap-2">
                        <Search className="h-3.5 w-3.5" />
                        <span>Search records, accounts, or orders…</span>
                      </span>
                      <span className="pv-badge pv-mono text-[10.5px]">Filter</span>
                    </button>

                    {/* Universal 3-Metric KPI Strip */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="pv-card pv-card-compact">
                        <div className="pv-muted-text text-[12px] font-medium">Active MRR</div>
                        <div className="mt-1.5 flex items-baseline justify-between gap-2">
                          <span className="pv-heading pv-mono text-[22px] font-semibold">
                            $48,200
                          </span>
                          <span className="pv-success-text pv-mono text-[11.5px] font-medium">
                            +12.4%
                          </span>
                        </div>
                      </div>
                      <div className="pv-card pv-card-compact">
                        <div className="pv-muted-text text-[12px] font-medium">Open Orders</div>
                        <div className="mt-1.5 flex items-baseline justify-between gap-2">
                          <span className="pv-heading pv-mono text-[22px] font-semibold">124</span>
                          <span className="pv-muted-text pv-mono text-[11.5px]">18 today</span>
                        </div>
                      </div>
                      <div className="pv-card pv-card-compact">
                        <div className="pv-muted-text text-[12px] font-medium">Avg Response</div>
                        <div className="mt-1.5 flex items-baseline justify-between gap-2">
                          <span className="pv-heading pv-mono text-[22px] font-semibold">142ms</span>
                          <span className="pv-success-text pv-mono text-[11.5px] font-medium">
                            Healthy
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="pv-muted-text text-[13px] font-medium">Recent activity</h2>
                        <button
                          type="button"
                          onClick={() => setScreen('table')}
                          className="pv-muted-text text-[12.5px] font-medium cursor-pointer"
                        >
                          See all
                        </button>
                      </div>

                      <div className="pv-list-gap">
                        {ITEMS.map((item) => (
                          <div
                            key={item.name}
                            className="pv-card pv-card-compact flex items-center justify-between gap-4"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="pv-row-avatar flex h-8 w-8 shrink-0 items-center justify-center text-xs font-semibold">
                                {item.name[0]}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-[13.5px] font-medium">{item.name}</div>
                                <div className="pv-muted-text truncate text-[12px]">
                                  {item.stage}
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <div className="pv-mono text-[13.5px] font-medium">{item.amount}</div>
                              <div className="pv-muted-text text-[12px]">{item.due}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {screen === 'table' && (
                  <div className="pv-stack">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h1 className="pv-heading text-[22px] font-semibold">Accounts</h1>
                        <p className="pv-muted-text mt-1 text-[13.5px]">
                          Live preview of your selected table style, filtering, and tabular sorting.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter accounts by status">
                        {(['All', 'Active', 'Review', 'Paused'] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            data-active={tableStatusFilter === status ? 'true' : 'false'}
                            onClick={() => setTableStatusFilter(status)}
                            className="pv-btn-row pressable"
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pv-table-wrap">
                      <table className="pv-table">
                        <thead>
                          <tr>
                            <th>Account</th>
                            <th>Status</th>
                            <th>
                              <button
                                type="button"
                                onClick={() => setTableSortDesc((v) => !v)}
                                className="inline-flex items-center gap-1 font-medium cursor-pointer"
                              >
                                <span>Value</span>
                                <span aria-hidden="true">{tableSortDesc ? '↓' : '↑'}</span>
                              </button>
                            </th>
                            <th>Due</th>
                            <th className="text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTableItems.map((item, idx) => (
                            <tr key={item.name}>
                              <td className="font-medium">
                                <div>{item.name}</div>
                                <div className="pv-muted-text text-[11.5px] font-normal">{item.stage}</div>
                              </td>
                              <td>
                                <span
                                  className={`pv-badge ${
                                    item.status === 'Active'
                                      ? 'pv-badge-success'
                                      : item.status === 'Review'
                                        ? 'pv-badge-warning'
                                        : ''
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </td>
                              <td className="pv-mono">{item.amount}</td>
                              <td className="pv-muted-text">{item.due}</td>
                              <td className="text-right">
                                <button
                                  type="button"
                                  data-testid={idx === 0 ? 'preview-trigger-modal' : undefined}
                                  onClick={(e) => openArchiveModal(item.name, e.currentTarget)}
                                  className="pv-btn-row pressable"
                                >
                                  Archive
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {screen === 'settings' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      showToast('Workspace settings saved.');
                    }}
                    className="pv-stack max-w-[520px]"
                  >
                    <div>
                      <h1 className="pv-heading text-[22px] font-semibold">Workspace</h1>
                      <p className="pv-muted-text mt-1 text-[13.5px]">
                        Manage defaults for your team workspace.
                      </p>
                    </div>

                    <div className="pv-card flex flex-col gap-4">
                      <div>
                        <label
                          htmlFor="pv-workspace-name"
                          className="mb-1.5 block text-[13px] font-medium"
                        >
                          Workspace name
                        </label>
                        <input
                          id="pv-workspace-name"
                          type="text"
                          defaultValue="Atelier Studio"
                          className="pv-input"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="pv-workspace-email"
                          className="mb-1.5 block text-[13px] font-medium"
                        >
                          Primary contact
                        </label>
                        <input
                          id="pv-workspace-email"
                          type="email"
                          defaultValue="rose@atelier.co"
                          className="pv-input"
                        />
                      </div>

                      <div className="pv-divider-top flex items-center justify-between pt-3">
                        <div>
                          <div className="text-[13px] font-medium">Auto-archive closed deals</div>
                          <div className="pv-muted-text text-[12px]">
                            Move signed contracts after 14 days
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-label="Auto-archive closed deals"
                          aria-checked={autoSave}
                          onClick={() => setAutoSave((v) => !v)}
                          className="pv-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full cursor-pointer"
                        >
                          <span className="pv-switch-thumb inline-block h-3.5 w-3.5 rounded-full" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[13px] font-medium">Weekly digest</div>
                          <div className="pv-muted-text text-[12px]">
                            Summary every Monday morning
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-label="Weekly digest"
                          aria-checked={weeklyDigest}
                          onClick={() => setWeeklyDigest((v) => !v)}
                          className="pv-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full cursor-pointer"
                        >
                          <span className="pv-switch-thumb inline-block h-3.5 w-3.5 rounded-full" />
                        </button>
                      </div>

                      <div className="pv-divider-top flex flex-wrap items-center justify-end gap-2 pt-3">
                        <button
                          type="button"
                          onClick={() => setScreen('overview')}
                          className="pv-btn-secondary pressable"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          data-testid="preview-trigger-toast"
                          className="pv-btn-primary pressable"
                        >
                          Save changes
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {screen === 'components' && (
                  <div className="pv-stack" data-testid="preview-components-view">
                    <div>
                      <h1 className="pv-heading text-[22px] font-semibold leading-tight">
                        Token Specimen
                      </h1>
                      <p className="pv-muted-text mt-1 text-[13.5px]">
                        Live controls, semantic status tones, and type hierarchy driven by your active tokens.
                      </p>
                    </div>

                    <div className="pv-card space-y-4">
                      <div className="pv-muted-text text-[12px] font-medium">
                        Buttons &amp; Corner Radius
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => showToast('Primary action triggered.')}
                          className="pv-btn-primary pressable"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Create invoice</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => showToast('Exported CSV snapshot.')}
                          className="pv-btn-secondary pressable"
                        >
                          Export CSV
                        </button>
                        <button
                          type="button"
                          onClick={() => showToast('Filters cleared.')}
                          className="pv-btn-ghost pressable"
                        >
                          Reset view
                        </button>
                        <button
                          type="button"
                          onClick={(e) => openArchiveModal('Production key', e.currentTarget)}
                          className="pv-btn-danger pressable"
                        >
                          Revoke key
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="pv-card space-y-3">
                        <div className="pv-muted-text text-[12px] font-medium">
                          Semantic Status Badges
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="pv-badge pv-badge-success">
                            <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
                            Operational
                          </span>
                          <span className="pv-badge pv-badge-warning">
                            <span className="pv-warning-dot h-1.5 w-1.5 rounded-full" />
                            Rate limited
                          </span>
                          <span className="pv-badge pv-badge-danger">
                            <span className="pv-danger-dot h-1.5 w-1.5 rounded-full" />
                            Failed deploy
                          </span>
                          <span className="pv-badge">Draft</span>
                        </div>

                        <div className="pv-divider-top space-y-1.5 pt-3">
                          <label htmlFor="pv-specimen-webhook" className="block text-[12px] font-medium">
                            Webhook endpoint
                          </label>
                          <input
                            id="pv-specimen-webhook"
                            type="text"
                            readOnly
                            value="http://insecure.local/hook"
                            className="pv-input pv-input-error"
                          />
                          <div className="pv-danger-text text-[11.5px]">
                            Endpoint must use HTTPS before enabling retries.
                          </div>
                        </div>
                      </div>

                      <div className="pv-card space-y-3">
                        <div className="pv-muted-text text-[12px] font-medium">
                          Typography &amp; Tabular Figures
                        </div>
                        <div className="space-y-2">
                          <div className="pv-heading text-[22px] font-semibold leading-tight">
                            Heading · {fonts.name}
                          </div>
                          <div className="text-[14px] leading-relaxed">
                            Body copy stays readable at 14px with crisp semantic contrast and strict 4/8px spacing rhythm.
                          </div>
                          <div className="pv-muted-text text-[12.5px]">
                            Secondary metadata · {density.name} ({density.cardPaddingPx}px card padding)
                          </div>
                          <div className="pv-divider-top pv-mono flex items-baseline justify-between pt-2.5 text-[13px]">
                            <span className="pv-muted-text">ARR Run Rate</span>
                            <span className="font-semibold">$186,420.00</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {screen === 'blocks' && (
                  <Suspense fallback={<div className="pv-muted-text text-[13px]">Loading blocks…</div>}>
                    <BlockCatalogView
                      selectedBlocks={selectedBlocks}
                      onToggleBlock={onToggleBlock}
                      onOpenSpecBag={onOpenSpecBag}
                    />
                  </Suspense>
                )}
              </div>
            </div>

            {archiveTarget && (
              <div
                className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4 md:absolute md:inset-0"
                onClick={closeArchiveModal}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Confirm archive"
                  data-testid="preview-modal"
                  onClick={(e) => e.stopPropagation()}
                  className="pv-overlay-surface sheet-enter w-full max-w-[380px] p-5"
                >
                  <h2 className="pv-heading text-[16px] font-semibold">
                    Archive {archiveTarget}?
                  </h2>
                  <p className="pv-muted-text mt-1.5 text-[13px] leading-relaxed">
                    This moves the contract out of your active pipeline. You can restore archived deals from workspace settings.
                  </p>
                  <div className="mt-5 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeArchiveModal}
                      className="pv-btn-secondary pressable"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const archivedName = archiveTarget;
                        closeArchiveModal();
                        showToast(`${archivedName} archived.`);
                      }}
                      className="pv-btn-primary pressable"
                    >
                      Confirm archive
                    </button>
                  </div>
                </div>
              </div>
            )}

            {toastMessage && (
              <div
                role="status"
                aria-live="polite"
                data-testid="preview-toast"
                onMouseEnter={() => {
                  toastPausedRef.current = true;
                  clearToastTimers();
                }}
                onMouseLeave={() => {
                  toastPausedRef.current = false;
                  scheduleToastExit(1800);
                }}
                onFocus={() => {
                  toastPausedRef.current = true;
                  clearToastTimers();
                }}
                onBlur={() => {
                  toastPausedRef.current = false;
                  scheduleToastExit(1800);
                }}
                className={`pv-overlay-surface fixed bottom-4 right-4 z-40 flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] md:absolute md:bottom-4 md:right-4 ${
                  toastFading ? 'toast-exit' : 'toast-enter'
                }`}
              >
                <Check className="pv-success-text h-3.5 w-3.5 shrink-0" />
                <span>{toastMessage}</span>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={dismissToastNow}
                  className="pv-muted-text ml-1 inline-flex h-5 w-5 items-center justify-center rounded cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
