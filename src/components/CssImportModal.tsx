import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { ColorTokens } from '../presets';
import {
  MAX_CSS_IMPORT_BYTES,
  parseGlobalsCssImport,
  type CssImportResult,
} from '../core/cssImport';

interface CssImportModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (result: CssImportResult) => void;
}

const ROLE_LABELS: ReadonlyArray<{ key: keyof ColorTokens; label: string }> = [
  { key: 'bg', label: 'Canvas' },
  { key: 'surface', label: 'Surface' },
  { key: 'muted', label: 'Muted' },
  { key: 'border', label: 'Border' },
  { key: 'text', label: 'Ink' },
  { key: 'textMuted', label: 'Muted ink' },
  { key: 'accent', label: 'Accent' },
  { key: 'success', label: 'Success' },
  { key: 'warning', label: 'Warning' },
  { key: 'danger', label: 'Danger' },
];

export function CssImportModal({ open, onClose, onApply }: CssImportModalProps) {
  const [rawCss, setRawCss] = useState('');
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      window.setTimeout(() => textareaRef.current?.focus(), 0);
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
  }, [open]);

  const parsed = useMemo(() => parseGlobalsCssImport(rawCss), [rawCss]);

  if (!open) return null;

  const hasInput = rawCss.trim().length > 0;
  const lightEntries = ROLE_LABELS.filter((r) => Boolean(parsed.light[r.key]));
  const darkEntries = ROLE_LABELS.filter((r) => Boolean(parsed.dark[r.key]));
  const canApply = parsed.ok && !parsed.oversized && parsed.parsedCount > 0;

  const inlineError = (() => {
    if (parsed.oversized) {
      return `Input exceeds the 50 KB limit (${(parsed.byteLength / 1024).toFixed(1)} KB). Paste only your :root and .dark token blocks.`;
    }
    if (hasInput && parsed.parsedCount === 0) {
      return 'No color variables found. Paste CSS variables inside :root, .dark, or [data-theme="dark"].';
    }
    return null;
  })();

  const handleApply = () => {
    if (!canApply) return;
    onApply(parsed);
    setRawCss('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Import globals.css tokens"
    >
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="sheet-enter relative z-10 flex max-h-[84dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-[#e5e5e2] bg-white shadow-[0_24px_60px_-20px_rgba(24,24,27,0.22)]">
        <div className="flex items-center justify-between border-b border-[#efefec] px-5 py-3.5">
          <div>
            <h2 className="text-[15px] font-medium text-[#18181b]">Import globals.css</h2>
            <p className="mt-0.5 text-[12px] text-[#6e6e73]">
              50 KB max · parsed client-side · Existing-App Mode keeps your stylesheet untouched
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <label htmlFor="formue-css-import-textarea" className="sr-only">
              Paste globals.css
            </label>
            <textarea
              id="formue-css-import-textarea"
              ref={textareaRef}
              value={rawCss}
              onChange={(e) => setRawCss(e.target.value)}
              placeholder={`:root {\n  --background: 0 0% 100%;\n  --foreground: 222.2 84% 4.9%;\n  --primary: oklch(0.52 0.21 262);\n}\n.dark {\n  --background: #0E0E11;\n  --foreground: #F4F4F5;\n}`}
              className="font-code h-36 w-full resize-none rounded-xl border border-[#e5e5e2] bg-[#fafaf9] p-3 text-[12px] leading-relaxed text-[#18181b] placeholder:text-[#6e6e73] focus:border-[#18181b] focus:outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6e6e73]">
              <span>Supports #hex, rgb(), hsl(), shadcn bare HSL, and oklch()</span>
              <span className="font-code">
                {(parsed.byteLength / 1024).toFixed(1)} / {MAX_CSS_IMPORT_BYTES / 1024} KB
              </span>
            </div>
          </div>

          {inlineError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#e5e5e2] bg-[#f5f5f4] px-3 py-2 text-[12px] text-[#18181b]"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309]" />
              <span>{inlineError}</span>
            </div>
          )}

          {parsed.parsedCount > 0 && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#efefec] pt-3 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-[11.5px] font-medium text-[#6e6e73]">
                  Light ({lightEntries.length})
                </div>
                {lightEntries.length === 0 ? (
                  <p className="text-[12px] text-[#6e6e73]">No light tokens detected.</p>
                ) : (
                  <ul className="divide-y divide-[#efefec] border-y border-[#efefec]">
                    {lightEntries.map((r) => {
                      const hex = parsed.light[r.key]!;
                      return (
                        <li
                          key={r.key}
                          className="flex items-center justify-between py-1.5 text-[12px]"
                        >
                          <span className="flex items-center gap-2 text-[#18181b]">
                            <span
                              className="h-3 w-3 rounded-[3px] border border-black/10"
                              style={{ backgroundColor: hex }}
                            />
                            {r.label}
                          </span>
                          <span className="font-code text-[11px] text-[#6e6e73]">{hex}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div>
                <div className="mb-2 text-[11.5px] font-medium text-[#6e6e73]">
                  Dark ({darkEntries.length})
                </div>
                {darkEntries.length === 0 ? (
                  <p className="text-[12px] text-[#6e6e73]">No dark tokens detected.</p>
                ) : (
                  <ul className="divide-y divide-[#efefec] border-y border-[#efefec]">
                    {darkEntries.map((r) => {
                      const hex = parsed.dark[r.key]!;
                      return (
                        <li
                          key={r.key}
                          className="flex items-center justify-between py-1.5 text-[12px]"
                        >
                          <span className="flex items-center gap-2 text-[#18181b]">
                            <span
                              className="h-3 w-3 rounded-[3px] border border-black/10"
                              style={{ backgroundColor: hex }}
                            />
                            {r.label}
                          </span>
                          <span className="font-code text-[11px] text-[#6e6e73]">{hex}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {(parsed.missingDarkTokens || parsed.unparsedVars.length > 0) && !inlineError && (
            <div className="space-y-1.5 rounded-lg border border-[#eaeae7] bg-[#fafaf9] px-3 py-2 text-[12px] text-[#63636b]">
              {parsed.missingDarkTokens && (
                <div className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309]" />
                  <span>Dark mode tokens not found; existing dark preview tokens will remain active.</span>
                </div>
              )}
              {parsed.unparsedVars.length > 0 && (
                <div className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309]" />
                  <span>
                    Skipped dynamic <span className="font-code">var(...)</span> references:{' '}
                    <span className="font-code">{parsed.unparsedVars.slice(0, 4).join(', ')}</span>
                    {parsed.unparsedVars.length > 4 ? ` (+${parsed.unparsedVars.length - 4})` : ''}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#efefec] bg-white px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="pressable inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canApply}
            onClick={handleApply}
            className="pressable inline-flex h-9 items-center rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            Apply tokens
          </button>
        </div>
      </div>
    </div>
  );
}
