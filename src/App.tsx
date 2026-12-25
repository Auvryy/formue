import { useEffect, useState } from 'react';
import { ExportModal } from './components/ExportModal';
import { LiveCanvas } from './components/LiveCanvas';
import { SidebarControls } from './components/SidebarControls';
import { LandingPage } from './components/landing/LandingPage';
import { encodeConfigToHash } from './core/urlCodec';
import { parseHashRoute } from './core/routeCodec';
import { useTasteConfig } from './hooks/useTasteConfig';

function initialRoute(): 'landing' | 'workbench' {
  if (typeof window === 'undefined') return 'landing';
  const parsed = parseHashRoute(window.location.hash);
  return parsed.view === 'workbench' ? 'workbench' : 'landing';
}

export default function App() {
  const [route, setRoute] = useState<'landing' | 'workbench'>(initialRoute);
  const { config, setConfig, resetConfig } = useTasteConfig(route === 'workbench');
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const openWorkbench = () => {
    setRoute('workbench');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const hash = encodeConfigToHash(config) || '#/workbench';
    window.history.replaceState(null, '', hash);
  };

  const goHome = () => {
    setRoute('landing');
    setExportOpen(false);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (route === 'landing') {
    return <LandingPage onOpenWorkbench={openWorkbench} />;
  }

  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-[#f5f5f4] text-[#18181b] lg:grid-cols-[308px_minmax(0,1fr)]">
      <SidebarControls
        config={config}
        onChange={setConfig}
        onReset={resetConfig}
        onOpenExport={() => setExportOpen(true)}
        onGoHome={goHome}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <LiveCanvas
        config={config}
        onToggleMode={(mode) => setConfig((prev) => ({ ...prev, previewMode: mode }))}
        onOpenMobileControls={() => setMobileOpen(true)}
      />

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        config={config}
      />
    </div>
  );
}
