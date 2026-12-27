import type { ReactNode } from 'react';
import { FreeformCanvas } from './FreeformCanvas';

interface ArtboardStageProps {
  mode: 'desktop' | 'mobile';
  desktopWidth?: number;
  mobileWidth?: number;
  frameBg?: string;
  resetKey?: string;
  children: ReactNode;
}

export function ArtboardStage({
  mode,
  desktopWidth = 1280,
  mobileWidth = 360,
  frameBg = '#ffffff',
  resetKey,
  children,
}: ArtboardStageProps) {
  const isMobileArtboard = mode === 'mobile';
  const contentWidth = isMobileArtboard ? mobileWidth : desktopWidth;

  return (
    <div
      data-testid="studio-artboard-stage"
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <FreeformCanvas
        mode={isMobileArtboard ? 'site-mobile' : 'site-desktop'}
        contentWidth={contentWidth}
        resetKey={resetKey ?? mode}
        testId="site-canvas-stage"
      >
        <div
          className={
            isMobileArtboard
              ? 'w-full overflow-hidden rounded-[24px]'
              : 'w-full overflow-hidden rounded-[10px]'
          }
          style={{
            backgroundColor: frameBg,
            boxShadow: isMobileArtboard
              ? '0 24px 64px -24px rgba(24,24,27,0.2), 0 0 0 1px rgba(24,24,27,0.08)'
              : '0 24px 64px -24px rgba(24,24,27,0.18), 0 0 0 1px rgba(24,24,27,0.06)',
          }}
        >
          {children}
        </div>
      </FreeformCanvas>
    </div>
  );
}
