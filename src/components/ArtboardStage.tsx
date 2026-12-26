import { useEffect, useRef, useState, type ReactNode } from 'react';

export type ZoomSetting = 'fit' | number;

interface ArtboardStageProps {
  artboardWidth: number;
  label: string;
  zoom: ZoomSetting;
  onScaleChange?: (effectiveScale: number) => void;
  children: ReactNode;
}

/**
 * Bounded Figma-style studio artboard stage.
 * - On desktop/laptop (>= 768px stage): renders the simulated website at its true
 *   artboard width (e.g., 1280px desktop or 390px mobile) with auto-fit or manual zoom
 *   and bounded drag-to-pan / scroll so the user sees the real full-width layout without
 *   squishing it to their browser pane or getting lost in infinite space.
 * - On narrow viewports (< 768px): falls back to native 100% responsive flow with zero
 *   CSS transform so mobile viewports stay 0px overflow and fixed overlays stay anchored.
 */
export function ArtboardStage({
  artboardWidth,
  label,
  zoom,
  onScaleChange,
  children,
}: ArtboardStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const panStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  }>({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });

  const [stageWidth, setStageWidth] = useState<number>(1100);
  const [contentHeight, setContentHeight] = useState<number>(860);
  const [isPanning, setIsPanning] = useState(false);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const update = () => setStageWidth(stageEl.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;
    const update = () => {
      const h = contentEl.offsetHeight;
      if (h > 0) setContentHeight(h);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(contentEl);
    return () => ro.disconnect();
  }, [artboardWidth]);

  const isCompactHost = stageWidth < 768;
  const horizontalMargin = 72;
  const fitScale = Math.min(1, Math.max(0.45, (stageWidth - horizontalMargin) / artboardWidth));
  const effectiveScale = isCompactHost ? 1 : zoom === 'fit' ? fitScale : zoom;

  useEffect(() => {
    onScaleChange?.(effectiveScale);
  }, [effectiveScale, onScaleChange]);

  const handleStageMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isCompactHost) return;
    // Allow bounded drag-panning when clicking the dotted stage canvas or holding middle mouse
    const clickedBackground = e.target === e.currentTarget || (e.target as HTMLElement).dataset.stageBackdrop === 'true';
    if (!clickedBackground && e.button !== 1) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;
    e.preventDefault();
    panStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: stageEl.scrollLeft,
      scrollTop: stageEl.scrollTop,
    };
    setIsPanning(true);
  };

  useEffect(() => {
    if (!isPanning) return;
    const onMove = (e: MouseEvent) => {
      const stageEl = stageRef.current;
      if (!stageEl || !panStateRef.current.active) return;
      const dx = e.clientX - panStateRef.current.startX;
      const dy = e.clientY - panStateRef.current.startY;
      stageEl.scrollLeft = panStateRef.current.scrollLeft - dx;
      stageEl.scrollTop = panStateRef.current.scrollTop - dy;
    };
    const onUp = () => {
      panStateRef.current.active = false;
      setIsPanning(false);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isPanning]);

  if (isCompactHost) {
    return (
      <div
        ref={stageRef}
        className="studio-stage flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
      >
        <div className="mx-auto w-full">{children}</div>
      </div>
    );
  }

  const scaledWidth = Math.round(artboardWidth * effectiveScale);
  const scaledHeight = Math.round(contentHeight * effectiveScale);

  return (
    <div
      ref={stageRef}
      data-testid="studio-artboard-stage"
      onMouseDown={handleStageMouseDown}
      className={`studio-stage relative flex-1 overflow-auto ${
        isPanning ? 'cursor-grabbing select-none' : 'cursor-default'
      }`}
    >
      {/* Bounded studio surface with generous finite margins around the full-size artboard */}
      <div
        data-stage-backdrop="true"
        className="flex min-h-full min-w-full flex-col items-center justify-start px-9 py-8"
      >
        <div
          data-stage-backdrop="true"
          className="mb-2.5 flex items-center justify-between gap-3"
          style={{ width: `${scaledWidth}px` }}
        >
          <span className="font-code text-[11px] font-medium text-[#6e6e73]">{label}</span>
          <span className="font-code text-[11px] text-[#6e6e73]">
            {Math.round(effectiveScale * 100)}% · drag canvas to pan
          </span>
        </div>

        <div
          className="relative shrink-0"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
        >
          <div
            ref={contentRef}
            className="origin-top-left"
            style={{
              width: `${artboardWidth}px`,
              transform: effectiveScale === 1 ? undefined : `scale(${effectiveScale})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
