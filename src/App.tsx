import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BLOCK_VARIANTS, type PageTemplateId, type TasteConfig } from './presets';
import type { CssImportResult } from './core/cssImport';
import { kitToTasteConfig, sanitizeSelectedBlocks, type TasteKitV1 } from './core/schema';
import { decodeTasteToken, encodeTasteToken } from './core/urlCodec';
import { AppHeader } from './components/AppHeader';
import type { StudioMode } from './components/LiveCanvas';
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

interface BagFlyParticle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
}

function BagFlyDot({
  particle,
  onDone,
}: {
  particle: BagFlyParticle;
  onDone: (id: number) => void;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== 'function') {
      onDone(particle.id);
      return;
    }
    const sx = particle.x - 6;
    const sy = particle.y - 6;
    const ex = particle.tx - 6;
    const ey = particle.ty - 6;
    const mx = (sx + ex) / 2;
    const my = Math.min(sy, ey) - 48;

    const anim = el.animate(
      [
        { transform: `translate3d(${sx}px, ${sy}px, 0) scale(1)`, opacity: 1 },
        { transform: `translate3d(${mx}px, ${my}px, 0) scale(1.15)`, opacity: 0.92, offset: 0.45 },
        { transform: `translate3d(${ex}px, ${ey}px, 0) scale(0.55)`, opacity: 0.1 },
      ],
      {
        duration: 360,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    const finish = () => onDone(particle.id);
    anim.onfinish = finish;
    anim.oncancel = finish;
    const fallback = window.setTimeout(finish, 420);
    return () => {
      window.clearTimeout(fallback);
      anim.cancel();
    };
  }, [particle, onDone]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] h-3 w-3 rounded-full bg-[#18181b] shadow-[0_4px_12px_rgba(24,24,27,0.35)]"
    />
  );
}

function BagFlyPortal() {
  const [particles, setParticles] = useState<BagFlyParticle[]>([]);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const onFly = (event: Event) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const detail = (event as CustomEvent<{ x?: number; y?: number }>).detail;
      if (!detail || typeof detail.x !== 'number' || typeof detail.y !== 'number') return;
      const target = document.querySelector('[data-testid="header-spec-bag-btn"]');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      const id = nextIdRef.current++;
      setParticles((prev) => [
        ...prev,
        {
          id,
          x: detail.x as number,
          y: detail.y as number,
          tx: rect.left + rect.width / 2,
          ty: rect.top + rect.height / 2,
        },
      ]);
    };

    window.addEventListener('formue:bag-fly', onFly);
    return () => window.removeEventListener('formue:bag-fly', onFly);
  }, []);

  if (particles.length === 0) return null;

  return (
    <>
      {particles.map((particle) => (
        <BagFlyDot
          key={particle.id}
          particle={particle}
          onDone={(id) => setParticles((prev) => prev.filter((p) => p.id !== id))}
        />
      ))}
    </>
  );
}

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
  const [activeTemplate, setActiveTemplate] = useState<PageTemplateId>('overview');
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

  useEffect(() => {
    if (view === 'landing') {
      void import('./components/ExportModal');
    } else if (view === 'kits' || view === 'submit') {
      void import('./components/ExportModal');
      void import('./components/SpecBagDrawer');
      void import('./components/CommandPalette');
    } else if (view === 'workbench') {
      ensureAllWorkbenchFontsLoaded();
      void import('./components/BlockCatalogView');
      void import('./components/ExportModal');
      void import('./components/SpecBagDrawer');
      void import('./components/CommandPalette');
    }
  }, [view]);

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
      if (e.ctrlKey && !e.altKey && key === 'e' && view !== 'landing') {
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

  const selectedBlocks = sanitizeSelectedBlocks(config.selectedBlocks);
  const specBagCount = selectedBlocks.length;
  const openCommandPalette = () => setCommandOpen(true);
  const openSpecBag = () => setSpecBagOpen(true);
  const openExportModal = () => {
    setGrabbedExport(null);
    setExportOpen(true);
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
          specBagCount={specBagCount}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenCommandPalette={openCommandPalette}
          onOpenSpecBag={openSpecBag}
          onOpenExport={openExportModal}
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
          specBagCount={specBagCount}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenCommandPalette={openCommandPalette}
          onOpenSpecBag={openSpecBag}
          onOpenExport={openExportModal}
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
          specBagCount={specBagCount}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenCommandPalette={openCommandPalette}
          onOpenSpecBag={openSpecBag}
          onOpenExport={openExportModal}
          onInspectKit={(kit) => goKitDetail(kit.slug)}
          onGrabKit={handleGrabKit}
          onCustomizeKit={handleCustomizeKit}
        />
      )}

      {view === 'submit' && (
        <SubmitPage
          config={config}
          user={user}
          specBagCount={specBagCount}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenCommandPalette={openCommandPalette}
          onOpenSpecBag={openSpecBag}
          onOpenExport={openExportModal}
        />
      )}

      {view === 'account' && (
        <AccountPage
          user={user}
          specBagCount={specBagCount}
          onSignOut={handleSignOut}
          onDeleteAccount={handleDeleteAccount}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenCommandPalette={openCommandPalette}
          onOpenSpecBag={openSpecBag}
          onOpenExport={openExportModal}
        />
      )}

      {view === 'privacy' && (
        <PrivacyPage
          user={user}
          specBagCount={specBagCount}
          onGoHome={goHome}
          onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGoKits={goKits}
          onGoSubmit={goSubmit}
          onGoAccount={goAccount}
          onGoPrivacy={goPrivacy}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenCommandPalette={openCommandPalette}
          onOpenSpecBag={openSpecBag}
          onOpenExport={openExportModal}
        />
      )}

      {view === 'workbench' && (
        <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b] lg:h-[100dvh] lg:overflow-hidden">
          <AppHeader
            activeView="workbench"
            user={user}
            specBagCount={specBagCount}
            onGoHome={goHome}
            onGoWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
            onGoKits={goKits}
            onGoSubmit={goSubmit}
            onGoAccount={goAccount}
            onOpenAuth={() => setAuthOpen(true)}
            onOpenCommandPalette={openCommandPalette}
            onOpenSpecBag={openSpecBag}
            onOpenExport={openExportModal}
            onOpenMobileControls={() => {
              setLibraryMobileOpen(false);
              setMobileOpen(true);
            }}
          />

          <div className="flex min-h-0 flex-1 overflow-hidden">
            <ComponentLibraryRail
              config={config}
              selectedBlocks={selectedBlocks}
              activeBlockId={activeBlockId}
              studioMode={studioMode}
              desktopVisible={leftRailVisible}
              mobileOpen={libraryMobileOpen}
              onPreviewBlock={(blockId) => {
                setActiveBlockId(blockId);
                setStudioMode('components');
              }}
              onToggleBlock={toggleBlock}
              onOpenSpecBag={openSpecBag}
              onCloseMobile={() => setLibraryMobileOpen(false)}
            />

            <LiveCanvas
              config={config}
              studioMode={studioMode}
              activeTemplate={activeTemplate}
              activeBlockId={activeBlockId}
              leftRailVisible={leftRailVisible}
              rightRailVisible={rightRailVisible}
              onChangeStudioMode={setStudioMode}
              onSelectTemplate={(id) => {
                setActiveTemplate(id);
                if (studioMode !== 'site') setStudioMode('site');
              }}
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
              activeTemplate={activeTemplate}
              isDirty={isDirty}
              onChange={setConfig}
              onSelectTemplate={(id) => {
                setActiveTemplate(id);
                if (studioMode !== 'site') setStudioMode('site');
              }}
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
              onOpenExport={openExportModal}
              onOpenCssImport={() => setCssImportOpen(true)}
              onGoKits={goKits}
              desktopVisible={rightRailVisible}
              mobileOpen={mobileOpen}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <BagFlyPortal />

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
            selectedBlocks={selectedBlocks}
            onClose={() => setSpecBagOpen(false)}
            onRemoveBlock={toggleBlock}
            onClearBlocks={clearBlocks}
            onBrowseBlocks={() => {
              setStudioMode('components');
              goWorkbench(activeKit?.slug ?? null);
            }}
            onExportBundle={openExportModal}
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
            onOpenExport={openExportModal}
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
