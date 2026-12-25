import { useEffect, useState } from 'react';
import type { TasteConfig } from './presets';
import { applyImportedCssToConfig, type CssImportResult } from './core/cssImport';
import { kitToTasteConfig, type TasteKitV1 } from './core/schema';
import { CssImportModal } from './components/CssImportModal';
import { ExportModal } from './components/ExportModal';
import { KitsGallery } from './components/KitsGallery';
import { LiveCanvas } from './components/LiveCanvas';
import { SidebarControls } from './components/SidebarControls';
import { LandingPage } from './components/landing/LandingPage';
import { useHashRouter } from './hooks/useHashRouter';
import { useTasteConfig } from './hooks/useTasteConfig';
import { ensureAllWorkbenchFontsLoaded } from './utils/fonts';

export default function App() {
  const { view, goHome, goKits, goWorkbench } = useHashRouter();
  const { config, setConfig, resetConfig, loadKit, activeKit, isDirty } = useTasteConfig(
    view === 'workbench'
  );
  const [exportOpen, setExportOpen] = useState(false);
  const [cssImportOpen, setCssImportOpen] = useState(false);
  const [grabbedExport, setGrabbedExport] = useState<{
    config: TasteConfig;
    kitName: string;
  } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Lazy-load extra workbench Google Fonts ONLY when entering the workbench
  useEffect(() => {
    if (view === 'workbench') {
      ensureAllWorkbenchFontsLoaded();
    }
  }, [view]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e' && view === 'workbench') {
        e.preventDefault();
        setCssImportOpen(false);
        setGrabbedExport(null);
        setExportOpen(true);
        return;
      }
      if (e.key === 'Escape') {
        if (exportOpen) {
          setExportOpen(false);
          setGrabbedExport(null);
        } else if (cssImportOpen) {
          setCssImportOpen(false);
        } else if (mobileOpen) {
          setMobileOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, exportOpen, cssImportOpen, mobileOpen]);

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

  const handleApplyCssImport = (result: CssImportResult) => {
    setConfig((prev) => applyImportedCssToConfig(prev, result));
  };

  const handleCloseExport = () => {
    setExportOpen(false);
    setGrabbedExport(null);
  };

  const activeExportConfig = grabbedExport ? grabbedExport.config : config;
  const activeExportKitName = grabbedExport ? grabbedExport.kitName : activeKit?.name;

  return (
    <>
      {view === 'landing' && (
        <LandingPage
          onOpenWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onOpenKits={goKits}
          onGrabKit={handleGrabKit}
          onCustomizeKit={handleCustomizeKit}
        />
      )}

      {view === 'kits' && (
        <KitsGallery
          onGoHome={goHome}
          onOpenWorkbench={() => goWorkbench(activeKit?.slug ?? null)}
          onGrabKit={handleGrabKit}
          onCustomizeKit={handleCustomizeKit}
        />
      )}

      {view === 'workbench' && (
        <div className="grid min-h-[100dvh] grid-cols-1 bg-[#f5f5f4] text-[#18181b] lg:grid-cols-[308px_minmax(0,1fr)]">
          <SidebarControls
            config={config}
            activeKit={activeKit}
            isDirty={isDirty}
            onChange={setConfig}
            onSelectKit={loadKit}
            onReset={resetConfig}
            onOpenExport={() => {
              setGrabbedExport(null);
              setExportOpen(true);
            }}
            onOpenCssImport={() => setCssImportOpen(true)}
            onGoHome={goHome}
            onGoKits={goKits}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />

          <LiveCanvas
            config={config}
            onToggleMode={(mode) => setConfig((prev) => ({ ...prev, previewMode: mode }))}
            onApplyColors={(colors) => setConfig((prev) => ({ ...prev, colors }))}
            onOpenMobileControls={() => setMobileOpen(true)}
          />
        </div>
      )}

      <ExportModal
        open={exportOpen}
        onClose={handleCloseExport}
        config={activeExportConfig}
        kitName={activeExportKitName}
      />

      <CssImportModal
        open={cssImportOpen}
        onClose={() => setCssImportOpen(false)}
        onApply={handleApplyCssImport}
      />
    </>
  );
}
