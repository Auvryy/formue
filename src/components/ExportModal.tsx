import { useMemo, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { TasteConfig } from '../presets';
import { compileFormueTokensCss, compileSkillMd } from '../core/compilers';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  config: TasteConfig;
}

export function ExportModal({ open, onClose, config }: ExportModalProps) {
  const [tab, setTab] = useState<'skill' | 'css'>('skill');
  const [copied, setCopied] = useState(false);

  const skill = useMemo(() => compileSkillMd(config), [config]);
  const css = useMemo(() => compileFormueTokensCss(config), [config]);
  const lineCount = skill.trimEnd().split('\n').length;

  if (!open) return null;

  const content = tab === 'skill' ? skill : css;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export design taste"
    >
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="sheet-enter relative z-10 flex max-h-[82dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#e5e5e2] bg-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.22)]">
        <div className="flex items-center justify-between border-b border-[#efefec] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-[9px] bg-[#f2f2f0] p-1">
              {(
                [
                  { id: 'skill', label: 'SKILL.md' },
                  { id: 'css', label: 'globals.css' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`pressable font-code rounded-[6px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                    tab === t.id
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#6e6e73] hover:text-[#18181b]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <span className="font-code text-[11px] text-[#8a8a90]">
              {lineCount} / 150 lines
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-[#fafaf9] p-5">
          <pre className="font-code whitespace-pre-wrap break-words text-[12px] leading-relaxed text-[#27272a]">
            <code>{content}</code>
          </pre>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#efefec] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={handleCopy}
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy {tab === 'skill' ? 'SKILL.md' : 'globals.css'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
