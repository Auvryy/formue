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
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import {
  getCardPreset,
  getControlPreset,
  getDensityPreset,
  getFontPairing,
  PAGE_TEMPLATES,
  type DualModeColors,
  type PageTemplateId,
  type TasteConfig,
} from '../presets';
import { getReadableOn } from '../core/color';
import { sanitizeSelectedBlocks } from '../core/schema';
import { ArtboardStage } from './ArtboardStage';
import { WcagPopover } from './WcagPopover';
import { StorefrontPreview } from './preview/StorefrontPreview';
import { WorkspacePreview } from './preview/WorkspacePreview';
import { EditorialPreview } from './preview/EditorialPreview';
import { InventoryPreview } from './preview/InventoryPreview';
import { TasksPreview } from './preview/TasksPreview';
import { LedgerPreview } from './preview/LedgerPreview';
import { PipelinePreview } from './preview/PipelinePreview';
import { InboxPreview } from './preview/InboxPreview';
import { CalendarPreview } from './preview/CalendarPreview';
import { SettingsPreview } from './preview/SettingsPreview';

const BlockCatalogView = lazy(() =>
  import('./BlockCatalogView').then((m) => ({ default: m.BlockCatalogView }))
);

export type StudioMode = 'site' | 'components';

interface LiveCanvasProps {
  config: TasteConfig;
  studioMode: StudioMode;
  activeTemplate: PageTemplateId;
  activeBlockId: string;
  leftRailVisible: boolean;
  rightRailVisible: boolean;
  onChangeStudioMode: (mode: StudioMode) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
  onSelectBlock: (blockId: string) => void;
  onToggleLeftRail: () => void;
  onToggleRightRail: () => void;
  onOpenLibraryMobile: () => void;
  onToggleMode: (mode: 'light' | 'dark') => void;
  onApplyColors: (colors: DualModeColors) => void;
  onToggleBlock: (blockId: string) => void;
}

type FrameViewport = 'desktop' | 'mobile';

export function LiveCanvas({
  config,
  studioMode,
  activeTemplate,
  activeBlockId,
  leftRailVisible,
  rightRailVisible,
  onChangeStudioMode,
  onSelectTemplate,
  onSelectBlock,
  onToggleLeftRail,
  onToggleRightRail,
  onOpenLibraryMobile,
  onToggleMode,
  onApplyColors,
  onToggleBlock,
}: LiveCanvasProps) {
  const [frameViewport, setFrameViewport] = useState<FrameViewport>('desktop');
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });
  const [fullscreen, setFullscreen] = useState(false);
  const [bagItems, setBagItems] = useState<Array<{ id: string; title: string; priceValue: number }>>([]);
  const [archiveTarget, setArchiveTarget] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastFading, setToastFading] = useState(false);

  const modalTriggerRef = useRef<HTMLElement | null>(null);
  const templateTablistRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastFadeTimerRef = useRef<number | null>(null);
  const toastPausedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onMqChange = (e: MediaQueryListEvent) => setIsNarrowViewport(e.matches);
    setIsNarrowViewport(mq.matches);
    mq.addEventListener('change', onMqChange);
    return () => mq.removeEventListener('change', onMqChange);
  }, []);

  useEffect(() => {
    const list = templateTablistRef.current;
    if (!list) return;
    const activeTab = list.querySelector(`[data-template-tab="${activeTemplate}"]`) as HTMLElement | null;
    if (!activeTab) return;
    const left = activeTab.offsetLeft;
    const right = left + activeTab.offsetWidth;
    if (left < list.scrollLeft + 12) {
      list.scrollTo({ left: Math.max(0, left - 12), behavior: 'smooth' });
    } else if (right > list.scrollLeft + list.clientWidth - 24) {
      list.scrollTo({ left: right - list.clientWidth + 28, behavior: 'smooth' });
    }
  }, [activeTemplate]);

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
  const activeTheme = (config as TasteConfig & { theme?: string }).theme ?? 'minimalist';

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

  const isMobileFrame = frameViewport === 'mobile';
  const isCompactPreview = isMobileFrame || isNarrowViewport;

  return (
    <main
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex min-w-0 flex-col bg-[#f4f4f1]'
          : 'relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
      }
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[#e7e7e4] bg-[#fafaf9] px-2.5 sm:px-4">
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
                className={`fm-tip-trigger pressable hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${
                  leftRailVisible
                    ? 'border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4]'
                    : 'border-transparent bg-transparent text-[#6e6e73] hover:bg-[#efefec] hover:text-[#18181b]'
                }`}
              >
                <PanelLeft className="h-4 w-4" />
                <span className="fm-tip" role="tooltip">
                  {leftRailVisible ? 'Hide library' : 'Show library'}
                </span>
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
              className={`rounded-[7px] px-2.5 py-1 text-[12px] sm:text-[12.5px] font-medium whitespace-nowrap cursor-pointer ${
                studioMode === 'site'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#52525b] hover:text-[#18181b]'
              }`}
            >
              Site Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'components'}
              onClick={() => onChangeStudioMode('components')}
              className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] sm:text-[12.5px] font-medium whitespace-nowrap cursor-pointer ${
                studioMode === 'components'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#52525b] hover:text-[#18181b]'
              }`}
            >
              <span>Component</span>
            </button>
          </div>
        </div>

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
                  title="Desktop preview (1280px)"
                  className={`fm-tip-trigger inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                    !isMobileFrame
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                      : 'text-[#52525b] hover:text-[#18181b]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">Desktop</span>
                  <span className="fm-tip" role="tooltip">
                    Desktop (1280px)
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={isMobileFrame}
                  onClick={() => setFrameViewport('mobile')}
                  title="Mobile preview (360px)"
                  className={`fm-tip-trigger inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                    isMobileFrame
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                      : 'text-[#52525b] hover:text-[#18181b]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">Mobile</span>
                  <span className="fm-tip" role="tooltip">
                    Mobile (360px)
                  </span>
                </button>
              </div>

              <button
                type="button"
                aria-label={fullscreen ? 'Exit fullscreen preview' : 'Expand fullscreen preview'}
                title={fullscreen ? 'Exit fullscreen (Esc)' : 'Expand preview'}
                onClick={() => setFullscreen((v) => !v)}
                className="fm-tip-trigger pressable inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e5e2] bg-white text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
              >
                {fullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
                <span className="fm-tip" role="tooltip">
                  {fullscreen ? 'Exit fullscreen (Esc)' : 'Expand preview'}
                </span>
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
            title={
              config.previewMode === 'light'
                ? 'Switch to dark mode (Alt+D)'
                : 'Switch to light mode (Alt+D)'
            }
            onClick={() => onToggleMode(config.previewMode === 'light' ? 'dark' : 'light')}
            className="fm-tip-trigger pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-2 text-[12px] font-medium text-[#18181b] hover:bg-[#f5f5f4] sm:px-2.5 cursor-pointer"
          >
            {config.previewMode === 'light' ? (
              <Sun className="h-3.5 w-3.5 text-[#6e6e73]" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#6e6e73]" />
            )}
            <span className="hidden xl:inline">
              {config.previewMode === 'light' ? 'Light' : 'Dark'}
            </span>
            <span className="fm-tip" role="tooltip">
              {config.previewMode === 'light' ? 'Dark mode (Alt+D)' : 'Light mode (Alt+D)'}
            </span>
          </button>

          {!fullscreen && (
            <button
              type="button"
              onClick={onToggleRightRail}
              aria-pressed={rightRailVisible}
              aria-label={rightRailVisible ? 'Hide style controls' : 'Show style controls'}
              title={rightRailVisible ? 'Hide style controls' : 'Show style controls'}
              className={`fm-tip-trigger pressable hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${
                rightRailVisible
                  ? 'border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4]'
                  : 'border-transparent bg-transparent text-[#6e6e73] hover:bg-[#efefec] hover:text-[#18181b]'
              }`}
            >
              <PanelRight className="h-4 w-4" />
              <span className="fm-tip" role="tooltip">
                {rightRailVisible ? 'Hide controls' : 'Show controls'}
              </span>
            </button>
          )}
        </div>
      </div>

      {studioMode === 'site' && (
        <div className="relative flex h-9 shrink-0 items-center border-b border-[#e7e7e4] bg-[#f5f5f3]">
          <div
            ref={templateTablistRef}
            role="tablist"
            aria-label="Page template"
            className="fm-no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-2.5 pr-8 sm:px-4"
          >
            {PAGE_TEMPLATES.map((option) => {
              const active = activeTemplate === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  data-template-tab={option.id}
                  aria-selected={active}
                  onClick={() => onSelectTemplate(option.id)}
                  className={`shrink-0 rounded-[6px] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                      : 'text-[#52525b] hover:text-[#18181b]'
                  }`}
                >
                  {option.shortLabel}
                </button>
              );
            })}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[#f5f5f3] to-transparent"
          />
        </div>
      )}

      {studioMode === 'components' ? (
        <Suspense
          fallback={
            <div className="studio-stage flex flex-1 items-center justify-center text-[13px] text-[#6e6e73]">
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
          />
        </Suspense>
      ) : (
        <ArtboardStage
          mode={frameViewport}
          desktopWidth={1280}
          mobileWidth={360}
          frameBg={colors.bg}
          resetKey={`${frameViewport}:${activeTemplate}`}
        >
          <div
            style={pvVars}
            data-pv-theme={activeTheme}
            data-pv-mode={config.previewMode}
            data-pv-card={config.card}
            data-pv-table={config.table}
            className="pv-root pv-canvas-surface relative flex min-h-full flex-1 flex-col overflow-hidden"
          >
            {activeTemplate === 'storefront' && (
              <StorefrontPreview
                selectedBlocks={selectedBlocks}
                selectedSet={selectedSet}
                isMobileFrame={isCompactPreview}
                fontName={fonts.name}
                densityName={density.name}
                bagItems={bagItems}
                onAddBagItem={(item) => setBagItems((prev) => [...prev, item])}
                onClearBag={() => setBagItems([])}
                onSelectCardVariant={(variantId) => onToggleBlock(`product-card:${variantId}`)}
                onShowToast={showToast}
                onInspectComponent={() => onChangeStudioMode('components')}
                onSwitchArchetype={onSelectTemplate}
              />
            )}

            {activeTemplate === 'overview' && (
              <WorkspacePreview
                sidebarPreset={config.sidebar}
                selectedBlocks={selectedBlocks}
                selectedSet={selectedSet}
                isMobileFrame={isCompactPreview}
                fontName={fonts.name}
                densityName={density.name}
                onShowToast={showToast}
                onOpenArchiveModal={openArchiveModal}
                onInspectComponent={() => onChangeStudioMode('components')}
              />
            )}

            {activeTemplate === 'docs' && (
              <EditorialPreview
                fonts={fonts}
                selectedSet={selectedSet}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSwitchArchetype={onSelectTemplate}
              />
            )}

            {activeTemplate === 'inventory' && (
              <InventoryPreview
                sidebarPreset={config.sidebar}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSelectTemplate={onSelectTemplate}
              />
            )}

            {activeTemplate === 'tasks' && (
              <TasksPreview
                sidebarPreset={config.sidebar}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSelectTemplate={onSelectTemplate}
              />
            )}

            {activeTemplate === 'ledger' && (
              <LedgerPreview
                sidebarPreset={config.sidebar}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSelectTemplate={onSelectTemplate}
              />
            )}

            {activeTemplate === 'pipeline' && (
              <PipelinePreview
                sidebarPreset={config.sidebar}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSelectTemplate={onSelectTemplate}
              />
            )}

            {activeTemplate === 'inbox' && (
              <InboxPreview
                sidebarPreset={config.sidebar}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSelectTemplate={onSelectTemplate}
              />
            )}

            {activeTemplate === 'calendar' && (
              <CalendarPreview
                sidebarPreset={config.sidebar}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSelectTemplate={onSelectTemplate}
              />
            )}

            {activeTemplate === 'settings' && (
              <SettingsPreview
                sidebarPreset={config.sidebar}
                isMobileFrame={isCompactPreview}
                onShowToast={showToast}
                onSelectTemplate={onSelectTemplate}
              />
            )}
          </div>
        </ArtboardStage>
      )}

      {(archiveTarget || toastMessage) && (
        <div
          style={pvVars}
          data-pv-theme={activeTheme}
          data-pv-card={config.card}
          data-pv-table={config.table}
          className="pv-root pv-overlay-host pointer-events-none"
        >
          {archiveTarget && (
            <div
              className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4 md:absolute md:inset-0"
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
              className={`pv-overlay-surface pointer-events-auto fixed bottom-16 right-4 z-40 flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] md:absolute md:bottom-16 md:right-4 ${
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
      )}
    </main>
  );
}
