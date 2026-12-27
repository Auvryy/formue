import { lazy, Suspense, useEffect, useState } from 'react';
import { BLOCK_VARIANTS, type TasteConfig } from './presets';
import type { CssImportResult } from './core/cssImport';
import { kitToTasteConfig, sanitizeSelectedBlocks, type TasteKitV1 } from './core/schema';
import { decodeTasteToken, encodeTasteToken } from './core/urlCodec';
import { AppHeader } from './components/AppHeader';
import type { StudioMode } from './components/LiveCanvas';

const ComponentLibraryRail = lazy(() =>
  import('./components/ComponentLibraryRail').then((m) => ({ default: m.ComponentLibraryRail }))
);

const AccountPage = lazy(() =>
  import('./components/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);
const CreatorProfilePage = lazy(() =>
  import('./components/CreatorProfilePage').then((m) => ({ default: m.CreatorProfilePage }))
);
const CssImportModal = lazy(() =>
  import('./components/CssImportModal').then((m) => ({ default: m.CssImportModal }))
);
const ExportModal = lazy(() =>
  import('./components/ExportModal').then((m) => ({ default: m.ExportModal }))
);
const KitDetailPage = lazy(() =>
  import('./components/KitDetailPage').then((m) => ({ default: m.KitDetailPage }))
);
const KitsGallery = lazy(() =>
  import('./components/KitsGallery').then((m) => ({ default: m.KitsGallery }))
);
const LiveCanvas = lazy(() =>
  import('./components/LiveCanvas').then((m) => ({ default: m.LiveCanvas }))
);
const PrivacyPage = lazy(() =>
  import('./components/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const SidebarControls = lazy(() =>
  import('./components/SidebarControls').then((m) => ({ default: m.SidebarControls }))
);
const SpecBagDrawer = lazy(() =>
  import('./components/SpecBagDrawer').then((m) => ({ default: m.SpecBagDrawer }))
);
const SubmitPage = lazy(() =>
  import('./components/SubmitPage').then((m) => ({ default: m.SubmitPage }))
);
const LandingPage = lazy(() =>
  import('./components/landing/LandingPage').then((m) => ({ default: m.LandingPage }))
);
import { useHashRouter } from './hooks/useHashRouter';
import { useTasteConfig } from './hooks/useTasteConfig';
import { getDomainAddon } from './registry/loadAddons';
import {
  consumePendingSubmitToken,
  deleteCurrentAccount,
  fetchCurrentUser,
  IS_V2_API_ENABLED,
  logoutUser,
  startGithubLogin,
  type LiveUser,
} from './utils/api';
import { ensureAllWorkbenchFontsLoaded } from './utils/fonts';
import {
  deleteSavedTaste,
  loadSavedTastes,
  saveTastePreset,
  type SavedTasteEntry,
} from './utils/savedTastes';

export default function App() {
  const {
    route,
    view,
    goHome,
    goKits,
    goKitDetail,
    goCreator,
    goSubmit,
    goAccount,
    goPrivacy,
    goWorkbench,
  } = useHashRouter();
  const {
    config,
    setConfig,
    resetConfig,
    loadKit,
    applyAddon,
    toggleBlock,
    clearBlocks,
    undo,
    redo,
    canUndo,
    canRedo,
    activeKit,
    isDirty,
  } = useTasteConfig(view === 'workbench');

  const [user, setUser] = useState<LiveUser | null>(null);
  const [savedTastes, setSavedTastes] = useState<SavedTasteEntry[]>(loadSavedTastes);
  const [authOpen, setAuthOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [specBagOpen, setSpecBagOpen] = useState(false);
  const [studioMode, setStudioMode] = useState<StudioMode>('site');
  const [activeBlockId, setActiveBlockId] = useState<string>(BLOCK_VARIANTS[0].id);
  const [leftRailVisible, setLeftRailVisible] = useState(true);
  const [rightRailVisible, setRightRailVisible] = useState(true);
  const [libraryMobileOpen, setLibraryMobileOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [cssImportOpen, setCssImportOpen] = useState(false);
  const [grabbedExport, setGrabbedExport] = useState<{
    config: TasteConfig;
    kitName: string;
  } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Lazy-load extra workbench Google Fonts & warm modal chunks before user clicks
  useEffect(() => {
    if (view === 'landing' || view === 'kits') {
      void import('./components/ExportModal');
    } else if (view === 'workbench') {
      ensureAllWorkbenchFontsLoaded();
      void import('./components/BlockCatalogView');
      void import('./components/ExportModal');
      void import('./components/SpecBagDrawer');
      void import('./components/CommandPalette');
    }
  }, [view]);

  // Close transient overlays/drawers when switching routes (prevents stale modals on Back)
  useEffect(() => {
    setExportOpen(false);
    setGrabbedExport(null);
    setAuthOpen(false);
    setCssImportOpen(false);
    setSpecBagOpen(false);
    setCommandOpen(false);
    setMobileOpen(false);
    setLibraryMobileOpen(false);
  }, [view]);

  // Lock background scroll while a mobile drawer is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (mobileOpen || libraryMobileOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [mobileOpen, libraryMobileOpen]);

  // Hydrate V2 live GitHub session & restore any pending OAuth submit payload (no-op in static mode)
  useEffect(() => {
    if (!IS_V2_API_ENABLED) return;
    let active = true;
    fetchCurrentUser().then((liveUser) => {
      if (active && liveUser) setUser(liveUser);
    });
    const pendingToken = consumePendingSubmitToken();
    if (pendingToken) {
      const restored = decodeTasteToken(pendingToken);
      if (restored) {
        setConfig((prev) => ({ ...prev, ...restored, customBans: [] }));
      }
    }
    return () => {
      active = false;
    };
  }, [setConfig]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Never intercept Super / Windows / Meta OS shortcuts; use Ctrl / Alt only.
      if (e.metaKey) return;

      const key = e.key.toLowerCase();
      if (e.ctrlKey && !e.altKey && key === 'k') {
        e.preventDefault();
        setAuthOpen(false);
        setExportOpen(false);
        setCssImportOpen(false);
        setCommandOpen((prev) => !prev);
        return;
      }
      if (e.ctrlKey && !e.altKey && (key === 'z' || key === 'y') && view === 'workbench') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (
          tag !== 'INPUT' &&
          tag !== 'TEXTAREA' &&
          !authOpen &&
          !exportOpen &&
          !cssImportOpen &&
          !commandOpen
        ) {
          e.preventDefault();
          if (key === 'y' || e.shiftKey) redo();
          else undo();
          return;
        }
      }
      if (e.ctrlKey && !e.altKey && key === 'e' && view === 'workbench') {
        e.preventDefault();
        setCommandOpen(false);
        setCssImportOpen(false);
        setAuthOpen(false);
        setGrabbedExport(null);
        setExportOpen(true);
        return;
      }
      if (e.altKey && !e.ctrlKey && key === 'd' && view === 'workbench') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          setConfig((prev) => ({
            ...prev,
            previewMode: prev.previewMode === 'dark' ? 'light' : 'dark',
          }));
          return;
        }
      }
      if (e.key === 'Escape') {
        if (commandOpen) {
          setCommandOpen(false);
        } else if (specBagOpen) {
          setSpecBagOpen(false);
        } else if (authOpen) {
          setAuthOpen(false);
        } else if (exportOpen) {
          setExportOpen(false);
          setGrabbedExport(null);
        } else if (cssImportOpen) {
          setCssImportOpen(false);
        } else if (libraryMobileOpen) {
          setLibraryMobileOpen(false);
        } else if (mobileOpen) {
          setMobileOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, commandOpen, specBagOpen, authOpen, exportOpen, cssImportOpen, libraryMobileOpen, mobileOpen, undo, redo, setConfig]);

  const handleGrabKit = (kit: TasteKitV1) => {
    setGrabbedExport({ config: kitToTasteConfig(kit), kitName: kit.name });
    setExportOpen(true);
  };

  const handleCustomizeKit = (kit: TasteKitV1) => {
    loadKit(kit);
    setExportOpen(false);
    setGrabbedExport(null);
    goWorkbench(kit.slug);
  };

  const handleApplyAddon = (addonSlug: string) => {
    applyAddon(addonSlug);
    goWorkbench(activeKit?.slug ?? null);
  };

  const handleSavePreset = (name: string) => {
    setSavedTastes((prev) => saveTastePreset(name, config, prev));
  };

  const handleLoadSavedPreset = (entry: SavedTasteEntry) => {
    setConfig(structuredClone(entry.config));
    goWorkbench(entry.config.activeKitSlug ?? null);
  };

  const handleDeleteSavedPreset = (id: string) => {
    setSavedTastes((prev) => deleteSavedTaste(id, prev));
  };

  const handleApplyCssImport = async (result: CssImportResult) => {
    const { applyImportedCssToConfig } = await import('./core/cssImport');
    setConfig((prev) => applyImportedCssToConfig(prev, result));
  };

  const handleCloseExport = () => {
    setExportOpen(false);
    setGrabbedExport(null);
  };

  const handlePreviewSignIn = () => {
    setUser({ handle: 'auvryy', initial: 'A', isLiveSession: false });
  };

  const handleGithubSignIn = () => {
    const returnHash = view === 'submit' ? '#/submit' : '#/account';
    const pendingToken = view === 'submit' ? encodeTasteToken(config) : undefined;
    startGithubLogin(returnHash, pendingToken);
  };

  const handleSignOut = async () => {
    if (user?.isLiveSession) {
      await logoutUser();
    }
    setUser(null);
  };

  const handleDeleteAccount = async (): Promise<{ ok: boolean; error?: string }> => {
    if (user?.isLiveSession) {
      const res = await deleteCurrentAccount();
      if (!res.ok) return res;
    }
    setUser(null);
    return { ok: true };
  };

  const activeExportConfig = grabbedExport ? grabbedExport.config : config;
  const activeExportKitName = grabbedExport ? grabbedExport.kitName : activeKit?.name;
  const activeExportAddon = grabbedExport ? null : getDomainAddon(config.activeAddonSlug);

  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#f5f5f4]" />}>
      {view === 'landing' && (
        <LandingPage
          user={user}
          onOpenWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onOpenKits={goKits}
          onOpenSubmit={goSubmit}
          onOpenAccount={goAccount}
          onOpenPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onGrabKit={handleGrabKit}
          onCustomizeKit={handleCustomizeKit}
        />
      )}

      {view === 'kits' && (
        <KitsGallery
          user={user}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onInspectKit={(kit) => goKitDetail(kit.slug)}
          onGrabKit={handleGrabKit}
          onCustomizeKit={handleCustomizeKit}
          onApplyAddon={handleApplyAddon}
        />
      )}

      {view === 'kit-detail' && route.kitSlug && (
        <KitDetailPage
          slug={route.kitSlug}
          user={user}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenCreator={goCreator}
          onOpenKit={goKitDetail}
          onGrabKit={handleGrabKit}
          onCustomizeKit={handleCustomizeKit}
        />
      )}

      {view === 'creator' && route.creatorHandle && (
        <CreatorProfilePage
          handle={route.creatorHandle}
          user={user}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onInspectKit={(kit) => goKitDetail(kit.slug)}
          onGrabKit={handleGrabKit}
          onCustomizeKit={handleCustomizeKit}
        />
      )}

      {view === 'submit' && (
        <SubmitPage
          config={config}
          user={user}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
        />
      )}

      {view === 'account' && (
        <AccountPage
          user={user}
          onSignOut={handleSignOut}
          onDeleteAccount={handleDeleteAccount}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
        />
      )}

      {view === 'privacy' && (
        <PrivacyPage
          user={user}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
        />
      )}

      {view === 'workbench' && (
        <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b] lg:h-[100dvh] lg:overflow-hidden">
          <AppHeader
            activeView="workbench"
            user={user}
            specBagCount={sanitizeSelectedBlocks(config.selectedBlocks).length}
            onGoHome={goHome}
            onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
            onGoKits={goKits}
            onGoSubmit={goSubmit}
            onGoAccount={goAccount}
            onOpenAuth={() => setAuthOpen(true)}
            onOpenCommandPalette={() => setCommandOpen(true)}
            onOpenSpecBag={() => setSpecBagOpen(true)}
            onOpenExport={() => {
              setGrabbedExport(null);
              setExportOpen(true);
            }}
            onOpenMobileControls={() => {
              setLibraryMobileOpen(false);
              setMobileOpen(true);
            }}
          />

          {/* 3-Pane Website Creator Studio: Left Component Library | Center Live Stage | Right Style Inspector */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <ComponentLibraryRail
              config={config}
              selectedBlocks={sanitizeSelectedBlocks(config.selectedBlocks)}
              activeBlockId={activeBlockId}
              studioMode={studioMode}
              desktopVisible={leftRailVisible}
              mobileOpen={libraryMobileOpen}
              onPreviewBlock={(blockId) => {
                setActiveBlockId(blockId);
                setStudioMode('components');
              }}
              onToggleBlock={toggleBlock}
              onOpenSpecBag={() => setSpecBagOpen(true)}
              onCloseMobile={() => setLibraryMobileOpen(false)}
            />

            <LiveCanvas
              config={config}
              studioMode={studioMode}
              activeBlockId={activeBlockId}
              leftRailVisible={leftRailVisible}
              rightRailVisible={rightRailVisible}
              onChangeStudioMode={setStudioMode}
              onSelectBlock={(blockId) => {
                setActiveBlockId(blockId);
                setStudioMode('components');
              }}
              onToggleLeftRail={() => setLeftRailVisible((v) => !v)}
              onToggleRightRail={() => setRightRailVisible((v) => !v)}
              onOpenLibraryMobile={() => {
                setMobileOpen(false);
                setLibraryMobileOpen(true);
              }}
              onToggleMode={(mode) => setConfig((prev) => ({ ...prev, previewMode: mode }))}
              onApplyColors={(colors) => setConfig((prev) => ({ ...prev, colors }))}
              onToggleBlock={toggleBlock}
            />

            <SidebarControls
              config={config}
              activeKit={activeKit}
              isDirty={isDirty}
              onChange={setConfig}
              onSelectKit={loadKit}
              savedTastes={savedTastes}
              onSavePreset={handleSavePreset}
              onLoadSavedPreset={handleLoadSavedPreset}
              onDeleteSavedPreset={handleDeleteSavedPreset}
              onReset={resetConfig}
              onUndo={undo}
              onRedo={redo}
              canUndo={canUndo}
              canRedo={canRedo}
              onOpenExport={() => {
                setGrabbedExport(null);
                setExportOpen(true);
              }}
              onOpenCssImport={() => setCssImportOpen(true)}
              onGoKits={goKits}
              desktopVisible={rightRailVisible}
              mobileOpen={mobileOpen}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {authOpen && (
          <AuthModal
            open={authOpen}
            onClose={() => setAuthOpen(false)}
            onGithubSignIn={handleGithubSignIn}
            onPreviewSignIn={handlePreviewSignIn}
            onGoPrivacy={goPrivacy}
          />
        )}

        {exportOpen && (
          <ExportModal
            open={exportOpen}
            onClose={handleCloseExport}
            config={activeExportConfig}
            kitName={activeExportKitName}
            baseKit={grabbedExport ? null : activeKit}
            addon={activeExportAddon}
            isModified={!grabbedExport && isDirty}
            onPublishKit={() => {
              if (grabbedExport) {
                setConfig(grabbedExport.config);
              }
              goSubmit();
            }}
          />
        )}

        {cssImportOpen && (
          <CssImportModal
            open={cssImportOpen}
            onClose={() => setCssImportOpen(false)}
            onApply={handleApplyCssImport}
          />
        )}

        {specBagOpen && (
          <SpecBagDrawer
            open={specBagOpen}
            selectedBlocks={sanitizeSelectedBlocks(config.selectedBlocks)}
            onClose={() => setSpecBagOpen(false)}
            onRemoveBlock={toggleBlock}
            onClearBlocks={clearBlocks}
            onBrowseBlocks={() => {
              setStudioMode('components');
              goWorkbench(activeKit?.slug ?? null);
            }}
            onExportBundle={() => {
              setGrabbedExport(null);
              setExportOpen(true);
            }}
          />
        )}

        {commandOpen && (
          <CommandPalette
            open={commandOpen}
            previewMode={config.previewMode}
            savedTastes={savedTastes}
            onClose={() => setCommandOpen(false)}
            onSelectKit={handleCustomizeKit}
            onLoadSavedPreset={handleLoadSavedPreset}
            onApplyAddon={handleApplyAddon}
            onOpenExport={() => {
              setGrabbedExport(null);
              setExportOpen(true);
            }}
            onOpenCssImport={() => {
              goWorkbench(activeKit?.slug ?? null);
              setCssImportOpen(true);
            }}
            onToggleMode={() =>
              setConfig((prev) => ({
                ...prev,
                previewMode: prev.previewMode === 'dark' ? 'light' : 'dark',
              }))
            }
            onGoKits={goKits}
            onGoSubmit={goSubmit}
          />
        )}
      </Suspense>
    </Suspense>
  );
}
