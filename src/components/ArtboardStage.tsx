import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ArtboardStageProps {
  mode: 'desktop' | 'mobile';
  desktopWidth?: number;
  mobileWidth?: number;
  frameBg?: string;
  children: ReactNode;
}

function getIsMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 767px)').matches;
}

export function ArtboardStage({
  mode,
  desktopWidth = 1280,
  mobileWidth = 360,
  frameBg = '#ffffff',
  children,
}: ArtboardStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(getIsMobileViewport);
  const [hostWidth, setHostWidth] = useState<number>(1024);
  const [frameWidth, setFrameWidth] = useState<number>(920);
  const [frameHeight, setFrameHeight] = useState<number>(720);
  const [contentHeight, setContentHeight] = useState<number>(880);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    setIsMobileViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const update = () => setHostWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Only drop to unscaled responsive flow on actual phones (< 768px viewport),
  // NEVER on 1280x720 laptops with both studio side rails open.
  const isCompactHost = isMobileViewport;

  useEffect(() => {
    if (isCompactHost) return;
    const el = frameRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setFrameWidth(el.clientWidth);
      if (el.clientHeight > 0) setFrameHeight(el.clientHeight);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isCompactHost, mode]);

  useEffect(() => {
    if (isCompactHost) return;
    const el = contentRef.current;
    if (!el) return;
    const update = () => {
      const h = el.offsetHeight;
      if (h > 0) setContentHeight(h);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isCompactHost, mode, desktopWidth, mobileWidth]);

  // Native mobile host (360px mobile 360px / phones < 768px): zero transforms, zero wasted chrome
  if (isCompactHost) {
    return (
      <div
        ref={hostRef}
        data-testid="studio-artboard-stage"
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#f2f2ef] p-2.5 sm:p-4"
      >
        <div className="mx-auto w-full">{children}</div>
      </div>
    );
  }

  // Desktop host showing Mobile phone preview frame (360px 360px mobile width)
  if (mode === 'mobile') {
    const clampedPhoneWidth = Math.min(mobileWidth, Math.max(320, hostWidth - 32));
    return (
      <div
        ref={hostRef}
        data-testid="studio-artboard-stage"
        className="flex min-h-0 flex-1 flex-col items-center overflow-hidden bg-[#efefec] px-4 py-4"
      >
        <div
          ref={frameRef}
          className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto overflow-x-hidden rounded-[22px] border border-[#dcdcd6] shadow-[0_16px_42px_-20px_rgba(24,24,27,0.16)]"
          style={{ maxWidth: `${clampedPhoneWidth}px`, backgroundColor: frameBg }}
        >
          <div ref={contentRef} className="w-full">
            {children}
          </div>
        </div>
      </div>
    );
  }

  // Desktop host showing Desktop preview fitted cleanly edge-to-edge (0 horizontal scroll)
  const fitScale = Math.min(1, Math.max(0.35, frameWidth / desktopWidth));
  const scaledWidth = Math.floor(desktopWidth * fitScale);
  const minUnscaledHeight = Math.ceil(frameHeight / fitScale);
  const scaledHeight = Math.ceil(Math.max(contentHeight, minUnscaledHeight) * fitScale);

  return (
    <div
      ref={hostRef}
      data-testid="studio-artboard-stage"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#efefec] p-2.5 sm:p-3.5"
    >
      <div
        ref={frameRef}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden rounded-xl border border-[#e2e2dd] shadow-[0_10px_30px_-18px_rgba(24,24,27,0.14)]"
        style={{ backgroundColor: frameBg }}
      >
        <div
          className="relative mx-auto overflow-hidden"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
        >
          <div
            ref={contentRef}
            className="origin-top-left"
            style={{
              width: `${desktopWidth}px`,
              minHeight: `${minUnscaledHeight}px`,
              display: 'flex',
              flexDirection: 'column',
              transform: fitScale >= 0.999 ? undefined : `scale(${fitScale})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
