import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { Hand, Minus, MousePointer2, Plus } from 'lucide-react';

export interface FreeformCanvasProps {
  children: ReactNode;
  contentWidth: number;
  mode?: 'site-desktop' | 'site-mobile' | 'component';
  resetKey?: string;
  testId?: string;
}

interface ViewState {
  x: number;
  y: number;
  zoom: number;
}

interface Size {
  width: number;
  height: number;
}

const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2.0;

function clamp(value: number, min: number, max: number): number {
  if (min > max) return (min + max) / 2;
  return Math.min(max, Math.max(min, value));
}

function getIsMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 767px)').matches;
}

function isEditableElement(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
    return true;
  }
  return el.isContentEditable;
}

function computeInitialView(
  stage: Size,
  contentWidth: number,
  contentHeight: number,
  mode: 'site-desktop' | 'site-mobile' | 'component'
): ViewState {
  if (stage.width <= 0 || stage.height <= 0) {
    return { x: 24, y: 28, zoom: 1 };
  }

  if (mode === 'component') {
    const availW = Math.max(240, stage.width - 88);
    const availH = Math.max(180, stage.height - 128);
    const zW = availW / contentWidth;
    const zH = contentHeight > 0 ? availH / contentHeight : 1;
    const z = Math.round(clamp(Math.min(1, zW, zH), MIN_ZOOM, 1) * 1000) / 1000;
    const x = Math.round((stage.width - contentWidth * z) / 2);
    const y = Math.max(24, Math.round((stage.height - 44 - contentHeight * z) / 2));
    return { x, y, zoom: z };
  }

  if (mode === 'site-mobile') {
    const z = Math.round(clamp((stage.width - 64) / contentWidth, 0.5, 1) * 1000) / 1000;
    const x = Math.round((stage.width - contentWidth * z) / 2);
    const y =
      contentHeight > 0 && contentHeight * z < stage.height - 104
        ? Math.round((stage.height - 44 - contentHeight * z) / 2)
        : 28;
    return { x, y, zoom: z };
  }

  const fitZoom = clamp((stage.width - 64) / contentWidth, MIN_ZOOM, 1);
  const z = Math.round(fitZoom * 1000) / 1000;
  const x = Math.round((stage.width - contentWidth * z) / 2);
  return { x, y: 28, zoom: z };
}

function clampPan(
  x: number,
  y: number,
  zoom: number,
  stage: Size,
  contentWidth: number,
  contentHeight: number
): { x: number; y: number } {
  if (stage.width <= 0 || stage.height <= 0) return { x, y };
  const scaledW = contentWidth * zoom;
  const scaledH = Math.max(contentHeight, 240) * zoom;
  const marginX = Math.min(140, Math.max(80, stage.width * 0.2));
  const marginY = Math.min(140, Math.max(80, stage.height * 0.2));
  const minX = -scaledW + marginX;
  const maxX = stage.width - marginX;
  const minY = -scaledH + marginY;
  const maxY = stage.height - marginY;
  return {
    x: clamp(x, minX, maxX),
    y: clamp(y, minY, maxY),
  };
}

export function FreeformCanvas({
  children,
  contentWidth,
  mode = 'site-desktop',
  resetKey,
  testId,
}: FreeformCanvasProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(getIsMobileViewport);
  const [tool, setTool] = useState<'select' | 'hand'>('select');
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [view, setView] = useState<ViewState>({ x: 24, y: 28, zoom: 1 });

  const viewRef = useRef<ViewState>(view);
  const stageSizeRef = useRef<Size>({ width: 0, height: 0 });
  const contentHeightRef = useRef<number>(0);
  const userInteractedRef = useRef<boolean>(false);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
  }>({
    active: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startPanX: 0,
    startPanY: 0,
  });

  const commitView = useCallback((next: ViewState) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const applyFit = useCallback(() => {
    const next = computeInitialView(
      stageSizeRef.current,
      contentWidth,
      contentHeightRef.current,
      mode
    );
    userInteractedRef.current = false;
    commitView(next);
  }, [commitView, contentWidth, mode]);

  const resetToOneHundred = useCallback(() => {
    const stage = stageSizeRef.current;
    const contentH = contentHeightRef.current;
    const x = Math.round((stage.width - contentWidth) / 2);
    const y =
      mode === 'component'
        ? Math.max(24, Math.round((stage.height - 44 - contentH) / 2))
        : 28;
    userInteractedRef.current = true;
    commitView({ x, y, zoom: 1 });
  }, [commitView, contentWidth, mode]);

  const zoomAtPoint = useCallback(
    (nextZoomRaw: number, clientOffsetX: number, clientOffsetY: number) => {
      const prev = viewRef.current;
      const nextZoom = Math.round(clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM) * 1000) / 1000;
      if (Math.abs(nextZoom - prev.zoom) < 0.0005) return;
      const worldX = (clientOffsetX - prev.x) / prev.zoom;
      const worldY = (clientOffsetY - prev.y) / prev.zoom;
      const rawX = clientOffsetX - worldX * nextZoom;
      const rawY = clientOffsetY - worldY * nextZoom;
      const clamped = clampPan(
        rawX,
        rawY,
        nextZoom,
        stageSizeRef.current,
        contentWidth,
        contentHeightRef.current
      );
      userInteractedRef.current = true;
      commitView({ x: clamped.x, y: clamped.y, zoom: nextZoom });
    },
    [commitView, contentWidth]
  );

  const stepZoom = useCallback(
    (direction: 1 | -1) => {
      const stage = stageSizeRef.current;
      const factor = direction > 0 ? 1.15 : 1 / 1.15;
      zoomAtPoint(viewRef.current.zoom * factor, stage.width / 2, stage.height / 2);
    },
    [zoomAtPoint]
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    setIsMobileViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    if (isMobileViewport) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measureAndFit = () => {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      if (w <= 0 || h <= 0) return;
      stageSizeRef.current = { width: w, height: h };
      if (!userInteractedRef.current) {
        const next = computeInitialView(
          stageSizeRef.current,
          contentWidth,
          contentHeightRef.current,
          mode
        );
        commitView(next);
      } else {
        const cur = viewRef.current;
        const clamped = clampPan(
          cur.x,
          cur.y,
          cur.zoom,
          stageSizeRef.current,
          contentWidth,
          contentHeightRef.current
        );
        if (clamped.x !== cur.x || clamped.y !== cur.y) {
          commitView({ ...cur, x: clamped.x, y: clamped.y });
        }
      }
    };

    measureAndFit();
    const ro = new ResizeObserver(measureAndFit);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [commitView, contentWidth, isMobileViewport, mode]);

  useLayoutEffect(() => {
    if (isMobileViewport) return;
    const content = contentRef.current;
    if (!content) return;

    const measureContent = () => {
      const h = content.offsetHeight;
      if (h <= 0) return;
      contentHeightRef.current = h;
      if (!userInteractedRef.current && stageSizeRef.current.width > 0) {
        const next = computeInitialView(
          stageSizeRef.current,
          contentWidth,
          h,
          mode
        );
        commitView(next);
      }
    };

    measureContent();
    const ro = new ResizeObserver(measureContent);
    ro.observe(content);
    return () => ro.disconnect();
  }, [commitView, contentWidth, isMobileViewport, mode, resetKey]);

  useEffect(() => {
    if (isMobileViewport) return;
    userInteractedRef.current = false;
    if (stageSizeRef.current.width > 0) {
      const next = computeInitialView(
        stageSizeRef.current,
        contentWidth,
        contentHeightRef.current,
        mode
      );
      commitView(next);
    }
  }, [commitView, contentWidth, isMobileViewport, mode, resetKey]);

  useEffect(() => {
    if (isMobileViewport) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-canvas-hud="true"]')) return;

      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        const rect = viewport.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const delta = clamp(e.deltaY, -120, 120);
        const factor = Math.exp(-delta * 0.004);
        zoomAtPoint(viewRef.current.zoom * factor, cx, cy);
        return;
      }

      const prev = viewRef.current;
      const dx = e.shiftKey && e.deltaX === 0 ? e.deltaY : e.deltaX;
      const dy = e.shiftKey && e.deltaX === 0 ? 0 : e.deltaY;
      const clamped = clampPan(
        prev.x - dx,
        prev.y - dy,
        prev.zoom,
        stageSizeRef.current,
        contentWidth,
        contentHeightRef.current
      );
      userInteractedRef.current = true;
      commitView({ ...prev, x: clamped.x, y: clamped.y });
    };

    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, [commitView, contentWidth, isMobileViewport, zoomAtPoint]);

  useEffect(() => {
    if (isMobileViewport) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      if (isEditableElement(document.activeElement)) return;
      e.preventDefault();
      setSpaceHeld(true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpaceHeld(false);
      }
    };

    const onBlur = () => {
      setSpaceHeld(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isMobileViewport]);

  const panModeActive = tool === 'hand' || spaceHeld;

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-canvas-hud="true"]')) return;

    const isMiddle = e.button === 1;
    const isLeft = e.button === 0;
    const onBackground = !target?.closest('[data-canvas-artboard="true"]');

    if (!isMiddle && !(isLeft && (panModeActive || onBackground))) {
      return;
    }

    e.preventDefault();
    const prev = viewRef.current;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: prev.x,
      startPanY: prev.y,
    };
    setIsDragging(true);
    viewportRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startClientX;
    const dy = e.clientY - dragRef.current.startClientY;
    const prev = viewRef.current;
    const clamped = clampPan(
      dragRef.current.startPanX + dx,
      dragRef.current.startPanY + dy,
      prev.zoom,
      stageSizeRef.current,
      contentWidth,
      contentHeightRef.current
    );
    userInteractedRef.current = true;
    commitView({ ...prev, x: clamped.x, y: clamped.y });
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    setIsDragging(false);
    if (viewportRef.current?.hasPointerCapture(e.pointerId)) {
      viewportRef.current.releasePointerCapture(e.pointerId);
    }
  };

  if (isMobileViewport) {
    return (
      <div
        data-testid={testId}
        className="studio-stage min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3"
      >
        <div
          className={
            mode === 'component'
              ? 'mx-auto flex min-h-full w-full items-center justify-center py-4'
              : 'mx-auto w-full'
          }
        >
          {children}
        </div>
      </div>
    );
  }

  const dotSpacing = Math.max(10, 20 * view.zoom);
  const zoomPercent = Math.round(view.zoom * 100);
  const cursorClass = isDragging
    ? 'cursor-grabbing'
    : panModeActive
      ? 'cursor-grab'
      : 'cursor-default';

  return (
    <div
      ref={viewportRef}
      data-testid={testId}
      data-canvas-bg="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`studio-stage relative min-h-0 flex-1 overflow-hidden ${cursorClass} ${
        isDragging || panModeActive ? 'select-none' : ''
      }`}
      style={{
        backgroundColor: '#f4f4f1',
        backgroundImage: 'radial-gradient(#d4d4ce 1px, transparent 1px)',
        backgroundSize: `${dotSpacing}px ${dotSpacing}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
      }}
    >
      <div
        className="absolute left-0 top-0 origin-top-left will-change-transform"
        style={{
          transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.zoom})`,
        }}
      >
        <div
          ref={contentRef}
          data-canvas-artboard="true"
          className={panModeActive ? 'pointer-events-none select-none' : ''}
          style={{ width: `${contentWidth}px` }}
        >
          {children}
        </div>
      </div>

      <div
        data-canvas-hud="true"
        role="toolbar"
        aria-label="Canvas navigation controls"
        className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 select-none items-center gap-0.5 rounded-full border border-[#e5e5e2] bg-white/95 px-1.5 py-1 shadow-[0_6px_20px_-8px_rgba(24,24,27,0.16)] backdrop-blur-sm"
      >
        <button
          type="button"
          onClick={() => setTool('select')}
          aria-pressed={tool === 'select' && !spaceHeld}
          aria-label="Select and interact"
          title="Select & interact"
          className={`fm-tip-trigger inline-flex h-7 w-7 items-center justify-center rounded-full cursor-pointer ${
            tool === 'select' && !spaceHeld
              ? 'bg-[#18181b] text-white'
              : 'text-[#63636b] hover:bg-[#f2f2f0] hover:text-[#18181b]'
          }`}
        >
          <MousePointer2 className="h-3.5 w-3.5" />
          <span className="fm-tip fm-tip-top" role="tooltip">
            Select
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTool('hand')}
          aria-pressed={panModeActive}
          aria-label="Hand pan tool"
          title="Pan canvas (Space + drag)"
          className={`fm-tip-trigger inline-flex h-7 w-7 items-center justify-center rounded-full cursor-pointer ${
            panModeActive
              ? 'bg-[#18181b] text-white'
              : 'text-[#63636b] hover:bg-[#f2f2f0] hover:text-[#18181b]'
          }`}
        >
          <Hand className="h-3.5 w-3.5" />
          <span className="fm-tip fm-tip-top" role="tooltip">
            Pan (Space)
          </span>
        </button>

        <span className="mx-1 h-4 w-px bg-[#eaeae7]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => stepZoom(-1)}
          disabled={view.zoom <= MIN_ZOOM + 0.001}
          aria-label="Zoom out"
          title="Zoom out"
          className="fm-tip-trigger inline-flex h-7 w-7 items-center justify-center rounded-full text-[#63636b] hover:bg-[#f2f2f0] hover:text-[#18181b] disabled:opacity-35 cursor-pointer"
        >
          <Minus className="h-3.5 w-3.5" />
          <span className="fm-tip fm-tip-top" role="tooltip">
            Zoom out
          </span>
        </button>

        <button
          type="button"
          onClick={resetToOneHundred}
          aria-label="Reset zoom to 100%"
          title="Reset to 100%"
          className="fm-tip-trigger font-code inline-flex h-7 min-w-[46px] items-center justify-center rounded-full px-1.5 text-[11px] font-medium text-[#18181b] hover:bg-[#f2f2f0] cursor-pointer"
        >
          {zoomPercent}%
          <span className="fm-tip fm-tip-top" role="tooltip">
            Reset 100%
          </span>
        </button>

        <button
          type="button"
          onClick={() => stepZoom(1)}
          disabled={view.zoom >= MAX_ZOOM - 0.001}
          aria-label="Zoom in"
          title="Zoom in"
          className="fm-tip-trigger inline-flex h-7 w-7 items-center justify-center rounded-full text-[#63636b] hover:bg-[#f2f2f0] hover:text-[#18181b] disabled:opacity-35 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="fm-tip fm-tip-top" role="tooltip">
            Zoom in
          </span>
        </button>

        <span className="mx-1 h-4 w-px bg-[#eaeae7]" aria-hidden="true" />

        <button
          type="button"
          onClick={applyFit}
          aria-label="Fit canvas to view"
          title="Fit to view"
          className="fm-tip-trigger inline-flex h-7 items-center justify-center rounded-full px-2.5 text-[11px] font-medium text-[#52525b] hover:bg-[#f2f2f0] hover:text-[#18181b] cursor-pointer"
        >
          Fit
          <span className="fm-tip fm-tip-top" role="tooltip">
            Fit to view
          </span>
        </button>
      </div>
    </div>
  );
}
