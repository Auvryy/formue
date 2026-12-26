import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  Check,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  PanelLeft,
  PanelRight,
  Plus,
  Search,
  Settings,
  Smartphone,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import {
  getCardPreset,
  getControlPreset,
  getDensityPreset,
  getFontPairing,
  type DualModeColors,
  type TasteConfig,
} from '../presets';
import { getReadableOn } from '../core/color';
import { sanitizeSelectedBlocks } from '../core/schema';
import { ArtboardStage } from './ArtboardStage';
import { WcagPopover } from './WcagPopover';

const BlockCatalogView = lazy(() =>
  import('./BlockCatalogView').then((m) => ({ default: m.BlockCatalogView }))
);

export type StudioMode = 'site' | 'components';

interface LiveCanvasProps {
  config: TasteConfig;
  studioMode: StudioMode;
  activeBlockId: string;
  leftRailVisible: boolean;
  rightRailVisible: boolean;
  onChangeStudioMode: (mode: StudioMode) => void;
  onSelectBlock: (blockId: string) => void;
  onToggleLeftRail: () => void;
  onToggleRightRail: () => void;
  onOpenLibraryMobile: () => void;
  onToggleMode: (mode: 'light' | 'dark') => void;
  onApplyColors: (colors: DualModeColors) => void;
  onToggleBlock: (blockId: string) => void;
}

type SitePage = 'overview' | 'orders' | 'settings';
type FrameViewport = 'desktop' | 'mobile';
type TableStatusFilter = 'All' | 'Active' | 'Review' | 'Paused';

const BASE = import.meta.env.BASE_URL;

const FEATURED_ITEMS = [
  {
    id: 'lamp',
    title: 'Desk Lamp 02',
    subtitle: 'Brushed aluminum · Warm LED',
    price: '$185',
    image: `${BASE}images/specimen-lamp.jpg`,
    alt: 'Brushed aluminum architectural desk lamp on travertine stone',
  },
  {
    id: 'ceramic',
    title: 'Pour-Over Carafe',
    subtitle: 'Charcoal stoneware · 600ml',
    price: '$94',
    image: `${BASE}images/specimen-ceramic.jpg`,
    alt: 'Matte charcoal ceramic pour-over coffee carafe and cup',
  },
  {
    id: 'desk',
    title: 'Anodized 65% Board',
    subtitle: 'Machined silver · Blank PBT',
    price: '$260',
    image: `${BASE}images/specimen-desk.jpg`,
    alt: 'Minimal silver aluminum mechanical keyboard and cloth notebook on ash wood desk',
  },
] as const;

const ORDERS = [
  { name: 'Nordic Pay', stage: 'Fulfillment ready', amount: '$24,000', value: 24000, due: 'Today', status: 'Active' as const },
  { name: 'Linear Ops', stage: 'Invoice issued', amount: '$18,500', value: 18500, due: 'Thu', status: 'Active' as const },
  { name: 'Kestrel Cloud', stage: 'Customs review', amount: '$14,200', value: 14200, due: 'Fri', status: 'Review' as const },
  { name: 'Sora Studio', stage: 'Restock queued', amount: '$9,400', value: 9400, due: 'Mon', status: 'Paused' as const },
];

export function LiveCanvas({
  config,
  studioMode,
  activeBlockId,
  leftRailVisible,
  rightRailVisible,
  onChangeStudioMode,
  onSelectBlock,
  onToggleLeftRail,
  onToggleRightRail,
  onOpenLibraryMobile,
  onToggleMode,
  onApplyColors,
  onToggleBlock,
}: LiveCanvasProps) {
  const [sitePage, setSitePage] = useState<SitePage>('overview');
  const [frameViewport, setFrameViewport] = useState<FrameViewport>('desktop');
  const [fullscreen, setFullscreen] = useState(false);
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

  const selectedBlocks = useMemo(
    () => sanitizeSelectedBlocks(config.selectedBlocks),
    [config.selectedBlocks]
  );
  const selectedSet = useMemo(() => new Set(selectedBlocks), [selectedBlocks]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen]);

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
      '--pv-card-row-radius': `${Math.max(card.radiusPx, 8)}px`,
      '--pv-sidebar-radius': `${Math.max(card.radiusPx, 10)}px`,
      '--pv-btn-radius': btnRadius,
      '--pv-nav-radius': navRadius,
      '--pv-input-radius': `${control.inputRadiusPx}px`,
      '--pv-badge-radius': `${control.badgeRadiusPx}px`,
      '--pv-brand-radius': `${Math.min(control.buttonRadiusPx, 8)}px`,
      '--pv-avatar-radius': `${Math.min(card.radiusPx, 8)}px`,
      '--pv-card-pad': `${density.cardPaddingPx}px`,
      '--pv-card-pad-sm': `${Math.max(12, density.cardPaddingPx - 6)}px`,
      '--pv-container-pad': `${density.containerPaddingPx}px`,
      '--pv-section-gap': `${density.sectionGapPx}px`,
      '--pv-row-height': `${density.rowHeightPx}px`,
      '--pv-control-height': `${density.controlHeightPx}px`,
      '--pv-card-shadow': cardShadow,
      '--pv-frame-border': isDark ? 'rgba(255,255,255,0.08)' : '#e7e7e4',
      '--pv-frame-shadow': isDark
        ? '0 24px 60px -24px rgba(0, 0, 0, 0.55)'
        : '0 20px 50px -28px rgba(24, 24, 27, 0.14), 0 1px 3px rgba(24, 24, 27, 0.03)',
    } as CSSProperties;
  }, [colors, accentFg, card, control, density, fonts, isDark]);

  const filteredTableItems = useMemo(() => {
    const rows =
      tableStatusFilter === 'All'
        ? ORDERS
        : ORDERS.filter((item) => item.status === tableStatusFilter);
    return [...rows].sort((a, b) => (tableSortDesc ? b.value - a.value : a.value - b.value));
  }, [tableStatusFilter, tableSortDesc]);

  // Real simulated website navigation (distinct from Formue's outer tool mode switcher)
  const siteNavItems: Array<{
    id: SitePage;
    label: string;
    icon: typeof LayoutGrid;
    count?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'orders', label: 'Orders', icon: Table2, count: ORDERS.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const isIconRail = config.sidebar === 'compact-icon';
  const isTopbarOnly = config.sidebar === 'topbar-only';
  const isMobileFrame = frameViewport === 'mobile';

  const hasTopBanner = selectedSet.has('overlays-feedback:top-banner');
  const hasInlineAlert = selectedSet.has('overlays-feedback:inline-alert');
  const hasEditorialFooter = selectedSet.has('headers-footers:editorial-footer');
  const hasStatusBar = selectedSet.has('headers-footers:app-status-bar');
  const hasPricingBlock = selectedBlocks.some((id) => id.startsWith('pricing:'));
  const hasChipBar = selectedSet.has('search-toolbar:active-chip-bar');
  const hasSaasCards = selectedSet.has('product-card:saas-catalog');
  const hasHorizontalRows = selectedSet.has('product-card:horizontal-row');

  return (
    <main
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex min-w-0 flex-col bg-[#efefec]'
          : 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
      }
    >
      {/* Clean Sticky Studio Sub-Toolbar (DesignPrompts / Website Creator style) */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[#e7e7e4] bg-[#fafaf9] px-2.5 sm:px-4">
        {/* Left: Library Rail Toggle + Studio Mode Switcher (Site Preview vs 1-Component View) */}
        <div className="flex min-w-0 items-center gap-1.5">
          {!fullscreen && (
            <>
              <button
                type="button"
                onClick={onOpenLibraryMobile}
                aria-label="Open component library"
                data-testid="mobile-open-library-btn"
                className="pressable inline-flex lg:hidden h-8 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-2 text-[12px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-[#6e6e73]" />
                <span>Library</span>
              </button>

              <button
                type="button"
                onClick={onToggleLeftRail}
                aria-pressed={leftRailVisible}
                aria-label={leftRailVisible ? 'Hide component library' : 'Show component library'}
                title={leftRailVisible ? 'Hide component library' : 'Show component library'}
                className={`pressable hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${
                  leftRailVisible
                    ? 'border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4]'
                    : 'border-transparent bg-transparent text-[#6e6e73] hover:bg-[#efefec] hover:text-[#18181b]'
                }`}
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            </>
          )}

          <div
            role="tablist"
            aria-label="Studio workspace mode"
            className="inline-flex items-center rounded-[9px] bg-[#efefec] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'site'}
              onClick={() => onChangeStudioMode('site')}
              className={`rounded-[7px] px-2.5 py-1 text-[12px] sm:text-[12.5px] font-medium cursor-pointer ${
                studioMode === 'site'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              Site Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'components'}
              onClick={() => onChangeStudioMode('components')}
              className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] sm:text-[12.5px] font-medium cursor-pointer ${
                studioMode === 'components'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              <span>Component</span>
              {selectedBlocks.length > 0 && (
                <span className="font-code rounded-full bg-[#18181b] px-1.5 text-[10px] leading-[15px] text-white">
                  {selectedBlocks.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right: Desktop/Mobile + Fullscreen + WCAG + Light/Dark + Style Rail Toggle */}
        <div className="flex shrink-0 items-center gap-1.5">
          {studioMode === 'site' && (
            <div className="hidden md:flex items-center gap-1.5">
              <div
                aria-label="Preview viewport width"
                className="inline-flex items-center rounded-[9px] bg-[#efefec] p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={!isMobileFrame}
                  onClick={() => setFrameViewport('desktop')}
                  title="Desktop preview (fit to frame)"
                  className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                    !isMobileFrame
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                      : 'text-[#6e6e73] hover:text-[#18181b]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  aria-pressed={isMobileFrame}
                  onClick={() => setFrameViewport('mobile')}
                  title="Mobile 360px preview (360px mobile)"
                  className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                    isMobileFrame
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                      : 'text-[#6e6e73] hover:text-[#18181b]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Mobile</span>
                </button>
              </div>

              <button
                type="button"
                aria-label={fullscreen ? 'Exit fullscreen preview' : 'Expand fullscreen preview'}
                title={fullscreen ? 'Exit fullscreen (Esc)' : 'Expand preview'}
                onClick={() => setFullscreen((v) => !v)}
                className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e5e2] bg-white text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
              >
                {fullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          )}

          <WcagPopover colors={config.colors} onApplyColors={onApplyColors} />

          <button
            type="button"
            aria-label={
              config.previewMode === 'light'
                ? 'Switch preview to dark mode'
                : 'Switch preview to light mode'
            }
            onClick={() => onToggleMode(config.previewMode === 'light' ? 'dark' : 'light')}
            className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-2 text-[12px] font-medium text-[#18181b] hover:bg-[#f5f5f4] sm:px-2.5 cursor-pointer"
          >
            {config.previewMode === 'light' ? (
              <Sun className="h-3.5 w-3.5 text-[#6e6e73]" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#6e6e73]" />
            )}
            <span className="hidden xl:inline">
              {config.previewMode === 'light' ? 'Light' : 'Dark'}
            </span>
          </button>

          {!fullscreen && (
            <button
              type="button"
              onClick={onToggleRightRail}
              aria-pressed={rightRailVisible}
              aria-label={rightRailVisible ? 'Hide style controls' : 'Show style controls'}
              title={rightRailVisible ? 'Hide style controls' : 'Show style controls'}
              className={`pressable hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${
                rightRailVisible
                  ? 'border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4]'
                  : 'border-transparent bg-transparent text-[#6e6e73] hover:bg-[#efefec] hover:text-[#18181b]'
              }`}
            >
              <PanelRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mode A: Focused Single-Component Specimen Stage */}
      {studioMode === 'components' ? (
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center bg-[#efefec] text-[13px] text-[#6e6e73]">
              Loading component…
            </div>
          }
        >
          <BlockCatalogView
            config={config}
            pvVars={pvVars}
            activeBlockId={activeBlockId}
            selectedBlocks={selectedBlocks}
            onSelectBlock={onSelectBlock}
            onToggleBlock={onToggleBlock}
            onOpenLibraryMobile={onOpenLibraryMobile}
          />
        </Suspense>
      ) : (
        /* Mode B: Clean Framed Fit-to-Width Website Viewport */
        <ArtboardStage
          mode={frameViewport}
          desktopWidth={1280}
          mobileWidth={360}
          frameBg={colors.bg}
        >
          <div
            style={pvVars}
            data-pv-card={config.card}
            data-pv-table={config.table}
            className="pv-root relative flex flex-col overflow-hidden rounded-xl md:rounded-none md:border-0 md:shadow-none"
          >
            {/* Optional Spec-Bag Live Announcement Banner */}
            {hasTopBanner && (
              <div className="pv-block-status-bar flex flex-wrap items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-5 py-2 text-[12px]">
                <span>Autumn Industrial Objects collection is now available across EU &amp; US.</span>
                <span className="font-medium underline">Release notes →</span>
              </div>
            )}

            <div className="flex flex-1">
              {/* Simulated Website Sidebar (Navigates the simulated site only) */}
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
                          <span className="text-[14px] font-semibold tracking-[-0.01em]">
                            Atelier
                          </span>
                        )}
                      </div>
                      {!isIconRail && <Search className="pv-muted-text h-3.5 w-3.5" />}
                    </div>

                    <nav aria-label="Simulated app navigation" className="space-y-1">
                      {siteNavItems.map((item) => {
                        const Icon = item.icon;
                        const active = sitePage === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            title={item.label}
                            aria-label={item.label}
                            data-active={active}
                            onClick={() => setSitePage(item.id)}
                            className={`pv-nav-item flex w-full items-center ${
                              isIconRail ? 'justify-center px-0 py-2.5' : 'justify-between px-2.5 py-2'
                            } text-[13px] cursor-pointer`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon className="h-4 w-4 stroke-[1.7]" />
                              {!isIconRail && <span>{item.label}</span>}
                            </span>
                            {!isIconRail && item.count !== undefined && (
                              <span className="pv-muted-text pv-mono text-[11px]">
                                {item.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </nav>
                  </div>

                  <div
                    className={`pv-sidebar-footer flex items-center pt-3.5 ${
                      isIconRail ? 'justify-center' : 'gap-2.5 px-1.5'
                    }`}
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

              {/* Simulated Website Main Content Area */}
              <div className="flex min-w-0 flex-1 flex-col">
                {(isTopbarOnly || isMobileFrame) && (
                  <div className="pv-topbar flex h-12 sm:h-13 items-center justify-between gap-2 px-3 sm:px-5">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-6">
                      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
                          A
                        </span>
                        <span className="text-[13.5px] sm:text-[14px] font-semibold">Atelier</span>
                      </div>
                      <nav aria-label="Simulated app top navigation" className="flex items-center gap-0.5 sm:gap-1">
                        {siteNavItems.map((item) => {
                          const active = sitePage === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              data-active={active}
                              onClick={() => setSitePage(item.id)}
                              className="pv-nav-item px-2 py-1 text-[12px] sm:px-2.5 sm:py-1.5 sm:text-[12.5px] cursor-pointer"
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </nav>
                    </div>
                    {!isMobileFrame && (
                      <span className="pv-muted-text hidden sm:inline text-[12px]">Rose Li</span>
                    )}
                  </div>
                )}

                {/* Compact mobile in-app nav bar when host viewport is <768px & sidebar is hidden */}
                {!isTopbarOnly && !isMobileFrame && (
                  <div className="pv-topbar flex md:hidden h-12 items-center justify-between gap-2 px-3">
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px] font-semibold">
                        A
                      </span>
                      <span className="text-[13px] font-semibold">Atelier</span>
                    </div>
                    <nav aria-label="Simulated mobile app navigation" className="flex items-center gap-0.5">
                      {siteNavItems.map((item) => {
                        const active = sitePage === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-active={active}
                            onClick={() => setSitePage(item.id)}
                            className="pv-nav-item px-2 py-1 text-[11.5px] cursor-pointer"
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                )}

                <div className="pv-workspace flex-1">
                  {sitePage === 'overview' && (
                    <div className="pv-stack">
                      {/* Page Header */}
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h1 className="pv-heading text-[26px] font-semibold leading-[1.15]">
                            Studio Storefront &amp; Ops
                          </h1>
                          <p className="pv-muted-text mt-1 text-[14px]">
                            Live overview combining your navigation, cards, typography, spacing, and real imagery.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSitePage('orders')}
                            className="pv-btn-secondary pressable"
                          >
                            View orders
                          </button>
                          <button
                            type="button"
                            onClick={() => showToast('New catalog item created.')}
                            className="pv-btn-primary pressable"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>New product</span>
                          </button>
                        </div>
                      </div>

                      {/* Optional Spec-Bag Inline Alert */}
                      {hasInlineAlert && (
                        <div className="pv-block-alert flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]">
                          <div>
                            <div className="font-medium">Webhook signing key rotates in 3 days</div>
                            <div className="pv-muted-text text-[12px]">
                              Generate a replacement key in Workspace Settings before expiration.
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSitePage('settings')}
                            className="pv-btn-secondary"
                          >
                            Rotate key
                          </button>
                        </div>
                      )}

                      {/* Search Bar + Filter Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSitePage('orders')}
                          className="pv-input flex max-w-[460px] items-center justify-between gap-2 text-left text-[13px] cursor-pointer"
                        >
                          <span className="pv-muted-text flex min-w-0 items-center gap-2">
                            <Search className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">Search products, customers, or invoices…</span>
                          </span>
                          <span className="pv-badge pv-mono shrink-0 text-[10.5px]">Orders</span>
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="pv-badge pv-badge-success">
                            <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
                            Operational
                          </span>
                          <span className="pv-badge pv-badge-warning">
                            <span className="pv-warning-dot h-1.5 w-1.5 rounded-full" />
                            1 review
                          </span>
                        </div>
                      </div>

                      {/* Optional Spec-Bag Active Filter Chip Bar */}
                      {hasChipBar && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                          <span className="pv-badge">Status: In stock</span>
                          <span className="pv-badge">Region: EU &amp; US</span>
                          <span className="pv-badge">Fulfillment: Express</span>
                        </div>
                      )}

                      {/* 3-Column KPI Strip */}
                      <div className={`grid grid-cols-1 gap-4 ${isMobileFrame ? '' : 'sm:grid-cols-3'}`}>
                        <div className="pv-card pv-card-compact">
                          <div className="pv-muted-text text-[12px] font-medium">Monthly Revenue</div>
                          <div className="mt-2 flex items-baseline justify-between gap-2">
                            <span className="pv-heading pv-mono text-[24px] font-semibold">
                              $48,200
                            </span>
                            <span className="pv-success-text pv-mono text-[12px] font-medium">
                              +12.4%
                            </span>
                          </div>
                        </div>
                        <div className="pv-card pv-card-compact">
                          <div className="pv-muted-text text-[12px] font-medium">Active Orders</div>
                          <div className="mt-2 flex items-baseline justify-between gap-2">
                            <span className="pv-heading pv-mono text-[24px] font-semibold">124</span>
                            <span className="pv-muted-text pv-mono text-[12px]">18 shipping today</span>
                          </div>
                        </div>
                        <div className="pv-card pv-card-compact">
                          <div className="pv-muted-text text-[12px] font-medium">Avg Fulfillment</div>
                          <div className="mt-2 flex items-baseline justify-between gap-2">
                            <span className="pv-heading pv-mono text-[24px] font-semibold">14.2h</span>
                            <span className="pv-success-text pv-mono text-[12px] font-medium">
                              On target
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Featured Catalog Section with Real Editorial Photography */}
                      <div>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-[14px] font-medium">Featured Catalog Objects</h2>
                          <button
                            type="button"
                            onClick={() => onChangeStudioMode('components')}
                            className="pv-muted-text text-[12.5px] font-medium cursor-pointer"
                          >
                            Inspect component →
                          </button>
                        </div>

                        {hasHorizontalRows && !hasSaasCards ? (
                          <div className="space-y-3">
                            {FEATURED_ITEMS.map((item) => (
                              <div
                                key={item.id}
                                className="pv-card pv-card-compact flex flex-wrap items-center justify-between gap-3"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <div className="pv-block-media h-14 w-16 shrink-0 overflow-hidden">
                                    <img
                                      src={item.image}
                                      alt={item.alt}
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="truncate text-[14px] font-medium">{item.title}</div>
                                    <div className="pv-muted-text truncate text-[12px]">{item.subtitle}</div>
                                  </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                  <span className="pv-mono text-[13.5px] font-medium">{item.price}</span>
                                  <button
                                    type="button"
                                    onClick={() => showToast(`Added ${item.title} to draft order.`)}
                                    className="pv-btn-row pressable"
                                  >
                                    Add to order
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                        <div
                          className={`grid grid-cols-1 gap-5 ${
                            isMobileFrame ? '' : 'sm:grid-cols-3'
                          }`}
                        >
                          {FEATURED_ITEMS.map((item) => (
                            <div key={item.id} className="pv-card flex flex-col gap-3">
                              <div className="pv-block-media aspect-[4/3] overflow-hidden">
                                <img
                                  src={item.image}
                                  alt={item.alt}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div>
                                <div className="flex items-baseline justify-between gap-2 text-[14px]">
                                  <span className="font-medium">{item.title}</span>
                                  <span className="pv-mono font-medium">{item.price}</span>
                                </div>
                                <div className="pv-muted-text mt-0.5 text-[12.5px]">
                                  {item.subtitle}
                                </div>
                              </div>
                              <div className="pv-divider-top flex items-center justify-between pt-2.5">
                                <span className="pv-muted-text text-[12px]">
                                  {hasSaasCards ? 'Module · Ready' : 'In stock'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => showToast(`Added ${item.title} to draft order.`)}
                                  className="pv-btn-row pressable"
                                >
                                  {hasSaasCards ? 'Enable' : 'Add to order'}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        )}
                      </div>

                      {/* Asymmetric Lower Section: Recent Orders + Activity Feed */}
                      <div
                        className={`grid grid-cols-1 gap-5 ${
                          isMobileFrame ? '' : 'lg:grid-cols-12'
                        }`}
                      >
                        <div className={isMobileFrame ? '' : 'lg:col-span-7'}>
                          <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-[14px] font-medium">Recent Orders</h2>
                            <button
                              type="button"
                              onClick={() => setSitePage('orders')}
                              className="pv-muted-text text-[12.5px] font-medium cursor-pointer"
                            >
                              See all
                            </button>
                          </div>

                          <div className="pv-list-gap">
                            {ORDERS.map((item) => (
                              <div
                                key={item.name}
                                className="pv-card pv-card-compact flex items-center justify-between gap-4"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span className="pv-row-avatar flex h-8 w-8 shrink-0 items-center justify-center text-xs font-semibold">
                                    {item.name[0]}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="truncate text-[13.5px] font-medium">
                                      {item.name}
                                    </div>
                                    <div className="pv-muted-text truncate text-[12px]">
                                      {item.stage}
                                    </div>
                                  </div>
                                </div>

                                <div className="shrink-0 text-right">
                                  <div className="pv-mono text-[13.5px] font-medium">
                                    {item.amount}
                                  </div>
                                  <div className="pv-muted-text text-[12px]">{item.due}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className={isMobileFrame ? '' : 'lg:col-span-5'}>
                          <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-[14px] font-medium">Activity Feed</h2>
                            <span className="pv-muted-text text-[12px]">Live</span>
                          </div>
                          <div className="pv-card space-y-3 text-[13px]">
                            <div className="flex items-start justify-between gap-3">
                              <span className="flex items-start gap-2">
                                <span className="pv-success-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                                <span>Nordic Pay settled invoice #1048</span>
                              </span>
                              <span className="pv-muted-text pv-mono shrink-0 text-[11px]">2m</span>
                            </div>
                            <div className="pv-divider-top flex items-start justify-between gap-3 pt-3">
                              <span className="flex items-start gap-2">
                                <span className="pv-warning-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                                <span>Kestrel Cloud awaiting customs form</span>
                              </span>
                              <span className="pv-muted-text pv-mono shrink-0 text-[11px]">19m</span>
                            </div>
                            <div className="pv-divider-top flex items-start justify-between gap-3 pt-3">
                              <span className="flex items-start gap-2">
                                <span className="pv-success-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                                <span>Desk Lamp 02 restocked (42 units)</span>
                              </span>
                              <span className="pv-muted-text pv-mono shrink-0 text-[11px]">1h</span>
                            </div>
                            <div className="pv-divider-top pt-3">
                              <div className="pv-muted-text text-[11.5px]">Typography preview</div>
                              <div className="pv-heading mt-1 text-[16px] font-semibold">
                                {fonts.name} · {density.name}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Optional Live-Composed Pricing Section when added to Spec Bag */}
                      {hasPricingBlock && (
                        <div className="pv-divider-top pt-6">
                          <h2 className="pv-heading text-[18px] font-semibold">Plans (from Spec Bag)</h2>
                          <div
                            className={`mt-4 grid grid-cols-1 gap-4 ${
                              isMobileFrame ? '' : 'sm:grid-cols-2'
                            }`}
                          >
                            <div className="pv-card flex flex-col justify-between gap-4">
                              <div>
                                <div className="text-[14px] font-medium">Starter</div>
                                <div className="pv-heading pv-mono mt-1 text-[26px] font-semibold">
                                  $0
                                </div>
                                <p className="pv-muted-text mt-1 text-[12.5px]">
                                  3 active storefronts and standard webhooks.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => showToast('Starter plan selected.')}
                                className="pv-btn-secondary w-full justify-center"
                              >
                                Start free
                              </button>
                            </div>
                            <div className="pv-block-featured flex flex-col justify-between gap-4 p-5">
                              <div>
                                <div className="flex items-center justify-between">
                                  <span className="text-[14px] font-semibold">Team</span>
                                  <span className="pv-badge">Recommended</span>
                                </div>
                                <div className="pv-heading pv-mono mt-1 text-[26px] font-semibold">
                                  $49 / mo
                                </div>
                                <p className="pv-muted-text mt-1 text-[12.5px]">
                                  Unlimited seats, audit logs, and edge replicas.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => showToast('Team plan selected.')}
                                className="pv-btn-primary w-full justify-center"
                              >
                                Upgrade to Team
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {sitePage === 'orders' && (
                    <div className="pv-stack">
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <h1 className="pv-heading text-[24px] font-semibold">Orders</h1>
                          <p className="pv-muted-text mt-1 text-[13.5px]">
                            Interactive table preset preview with status filters and tabular sorting.
                          </p>
                        </div>

                        <div
                          className="flex flex-wrap items-center gap-1.5"
                          role="group"
                          aria-label="Filter accounts by status"
                        >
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
                                  <div className="pv-muted-text text-[11.5px] font-normal">
                                    {item.stage}
                                  </div>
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

                  {sitePage === 'settings' && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        showToast('Workspace settings saved.');
                      }}
                      className="pv-stack max-w-[560px]"
                    >
                      <div>
                        <h1 className="pv-heading text-[24px] font-semibold">Workspace Settings</h1>
                        <p className="pv-muted-text mt-1 text-[13.5px]">
                          Manage storefront defaults, notification switches, and webhook endpoints.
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
                            htmlFor="pv-workspace-webhook"
                            className="mb-1.5 block text-[13px] font-medium"
                          >
                            Webhook endpoint
                          </label>
                          <input
                            id="pv-workspace-webhook"
                            type="text"
                            defaultValue="http://insecure.local/hook"
                            className="pv-input pv-input-error"
                          />
                          <div className="pv-danger-text mt-1 text-[11.5px]">
                            Endpoint must use HTTPS before enabling retries.
                          </div>
                        </div>

                        <div className="pv-divider-top flex items-center justify-between pt-3">
                          <div>
                            <div className="text-[13px] font-medium">Auto-archive shipped orders</div>
                            <div className="pv-muted-text text-[12px]">
                              Move delivered orders out of active queue after 14 days
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-label="Auto-archive shipped orders"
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
                            onClick={() => setSitePage('overview')}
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
                </div>

                {/* Live Simulated Website Footer (Upgrades automatically when Footer / Status Bar is added to Spec Bag!) */}
                {hasEditorialFooter ? (
                  <footer className="pv-divider-top px-6 py-8 text-[12.5px]">
                    <div
                      className={`grid grid-cols-2 gap-6 ${
                        isMobileFrame ? '' : 'sm:grid-cols-4'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 font-semibold">
                          <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px]">
                            A
                          </span>
                          <span>Atelier</span>
                        </div>
                        <p className="pv-muted-text mt-2 text-[12px]">
                          Minimal objects and quiet software.
                        </p>
                      </div>
                      <div className="space-y-1">
                        <div className="font-medium">Product</div>
                        <div className="pv-muted-text">Catalog</div>
                        <div className="pv-muted-text">Pricing</div>
                      </div>
                      <div className="space-y-1">
                        <div className="font-medium">Resources</div>
                        <div className="pv-muted-text">Docs</div>
                        <div className="pv-muted-text">Status</div>
                      </div>
                      <div className="space-y-1">
                        <div className="font-medium">Company</div>
                        <div className="pv-muted-text">Privacy</div>
                        <div className="pv-muted-text">Contact</div>
                      </div>
                    </div>
                  </footer>
                ) : hasStatusBar ? (
                  <footer className="pv-block-status-bar pv-mono flex items-center justify-between rounded-none border-x-0 border-b-0 px-5 py-2 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
                      <span>Synced · production</span>
                    </span>
                    <span className="pv-muted-text">Atelier v2.6</span>
                  </footer>
                ) : (
                  <footer className="pv-divider-top flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-[12px]">
                    <span className="pv-muted-text">Atelier Studio · Preview footer</span>
                    <span className="pv-muted-text">Privacy · Terms · Status</span>
                  </footer>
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
                    This moves the order out of your active fulfillment queue. You can restore it anytime from workspace settings.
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
        </ArtboardStage>
      )}
    </main>
  );
}
