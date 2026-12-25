import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { DualModeColors } from '../presets';
import { auditPaletteContrast, autoFixPaletteContrast } from '../core/color';

interface WcagPopoverProps {
  colors: DualModeColors;
  onApplyColors: (next: DualModeColors) => void;
}

export function WcagPopover({ colors, onApplyColors }: WcagPopoverProps) {
  const [open, setOpen] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<{
    before: DualModeColors;
    appliedSignature: string;
  } | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);

  const currentSignature = useMemo(
    () =>
      `${JSON.stringify(colors.light).toUpperCase()}|${JSON.stringify(colors.dark).toUpperCase()}`,
    [colors]
  );

  // Clear Undo fix snapshot automatically on any subsequent manual config edit
  useEffect(() => {
    if (undoSnapshot && undoSnapshot.appliedSignature !== currentSignature) {
      setUndoSnapshot(null);
    }
  }, [currentSignature, undoSnapshot]);

  const audit = useMemo(() => auditPaletteContrast(colors), [colors]);
  const previewFix = useMemo(
    () => (audit.passing ? null : autoFixPaletteContrast(colors)),
    [audit.passing, colors]
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  // Zero UI chrome when passing and no active Undo snapshot
  if (audit.passing && !undoSnapshot) {
    return null;
  }

  const handleAutoFix = () => {
    if (!previewFix) return;
    const nextSig = `${JSON.stringify(previewFix.colors.light).toUpperCase()}|${JSON.stringify(
      previewFix.colors.dark
    ).toUpperCase()}`;
    setUndoSnapshot({
      before: structuredClone(colors),
      appliedSignature: nextSig,
    });
    onApplyColors(previewFix.colors);
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    const prev = undoSnapshot.before;
    setUndoSnapshot(null);
    onApplyColors(prev);
  };

  const isUndoState = Boolean(undoSnapshot) && audit.passing;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        data-testid="wcag-warning-trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          isUndoState
            ? 'Contrast auto-fix applied'
            : `${audit.failures.length} contrast warnings`
        }
        title={
          isUndoState
            ? 'Contrast fixed — click to undo'
            : `${audit.failures.length} WCAG 2.1 AA contrast issue(s)`
        }
        onClick={() => setOpen((v) => !v)}
        className="pressable relative inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#fafaf9] cursor-pointer"
      >
        {isUndoState ? (
          <RotateCcw className="h-3.5 w-3.5 text-[#18181b]" />
        ) : (
          <>
            <AlertTriangle className="h-3.5 w-3.5 text-[#b45309]" />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-[#b45309]"
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="WCAG 2.1 contrast audit"
          data-testid="wcag-popover"
          style={{ transformOrigin: 'top right' }}
          className="popover-enter absolute right-0 top-9 z-40 w-[288px] max-w-[calc(100vw-24px)] rounded-xl border border-[#e5e5e2] bg-white p-3.5 shadow-[0_16px_38px_-14px_rgba(24,24,27,0.22)]"
        >
          {isUndoState ? (
            <div className="space-y-3">
              <div>
                <div className="text-[13px] font-medium text-[#18181b]">
                  Contrast calibrated
                </div>
                <p className="mt-0.5 text-[12px] text-[#63636b]">
                  Both Light and Dark palettes now pass WCAG 2.1 AA.
                </p>
              </div>
              <button
                type="button"
                onClick={handleUndo}
                className="pressable inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-[#f5f5f4] text-[12.5px] font-medium text-[#18181b] hover:bg-[#eaeae7] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Undo fix
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#18181b]">
                  Contrast check
                </span>
                <span className="font-code text-[11px] text-[#6e6e73]">
                  {audit.failures.length} {audit.failures.length === 1 ? 'pair' : 'pairs'}
                </span>
              </div>

              <ul className="divide-y divide-[#efefec] border-y border-[#efefec]">
                {audit.failures.slice(0, 4).map((f) => {
                  const fixMatch = previewFix?.changes.find(
                    (c) => c.mode === f.mode && c.token === f.fgToken
                  );
                  return (
                    <li key={`${f.mode}-${f.pairId}`} className="py-2 text-[12px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[#18181b]">
                          {f.mode === 'light' ? 'Light' : 'Dark'} · {f.label}
                        </span>
                        <span className="font-code text-[11px] text-[#6e6e73]">
                          {f.ratio}:1 → {fixMatch ? `${fixMatch.afterRatio}:1` : `${f.required}:1`}
                        </span>
                      </div>
                      {fixMatch && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#6e6e73]">
                          <span
                            className="h-4 w-4 rounded-[4px] border border-black/15"
                            style={{ backgroundColor: fixMatch.before }}
                            title={fixMatch.before}
                          />
                          <span className="font-code">{fixMatch.before}</span>
                          <span>→</span>
                          <span
                            className="h-4 w-4 rounded-[4px] border border-black/15"
                            style={{ backgroundColor: fixMatch.after }}
                            title={fixMatch.after}
                          />
                          <span className="font-code text-[#18181b]">{fixMatch.after}</span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                data-testid="wcag-autofix-btn"
                onClick={handleAutoFix}
                className="pressable inline-flex h-8 w-full items-center justify-center rounded-lg bg-[#18181b] text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
              >
                Auto-fix
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
