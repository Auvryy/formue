import { useEffect, useState } from 'react';
import { ExportModal } from './components/ExportModal';
import { LiveCanvas } from './components/LiveCanvas';
import { SidebarControls } from './components/SidebarControls';
import { useTasteConfig } from './utils/urlState';

export default function App() {
  const { config, setConfig, resetConfig } = useTasteConfig();
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-[#f5f5f4] text-[#18181b] lg:grid-cols-[308px_minmax(0,1fr)]">
      <SidebarControls
        config={config}
        onChange={setConfig}
        onReset={resetConfig}
        onOpenExport={() => setExportOpen(true)}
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
