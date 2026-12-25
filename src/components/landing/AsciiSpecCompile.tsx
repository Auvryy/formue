import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface AsciiSpecCompileProps {
  onOpenWorkbench: () => void;
}

type SpecFileKey = 'skill' | 'design' | 'css';

const SPEC_FILES: Record<SpecFileKey, { label: string; meta: string; content: string }> = {
  skill: {
    label: 'SKILL.md',
    meta: '29 / 150 lines',
    content: `---
name: formue-design-taste
description: Calibrated UI rules for real web applications.
---

## Architecture
- Navigation: Floating rail (220px), 1px hairline border
- Cards: Crisp 1px border (#EAEAE7), 8px radius, zero shadow
- Density: Comfortable — strict 4px/8px spacing grid

## Anti-Taste Guardrails
- NEVER use purple/neon AI gradients or glowing buttons
- NEVER apply bouncy hover jumps on cards or controls
- NEVER nest bordered cards inside other cards
- NEVER invent arbitrary pixel spacing outside 4px/8px`,
  },
  design: {
    label: 'DESIGN.md',
    meta: 'Visual specification',
    content: `# DESIGN.md — Application System

## Surfaces (Light / Dark)
--bg:         #F5F5F4  /  #0E0E11
--surface:    #FFFFFF  /  #151519
--muted:      #F2F2F0  /  #1C1C22
--border:     #EAEAE7  /  #2A2A32
--accent:     #18181B  /  #F4F4F5

## Typography
Heading: Newsreader / Inter (-0.025em)
Body:    Inter 14px–16px (1.55 leading)
Data:    JetBrains Mono (tabular-nums)`,
  },
  css: {
    label: 'globals.css',
    meta: 'Tailwind v4 @theme',
    content: `@import "tailwindcss";

@theme {
  --font-heading: "Newsreader", Georgia, serif;
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;

  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-border: var(--border);
  --color-accent: var(--accent);

  --radius-card: 8px;
  --spacing-card: 20px;
  --spacing-gap: 20px;
}`,
  },
};

const SCRAMBLE_CHARS = '░▒▓┼─│┌┐└┘▪·';

export function AsciiSpecCompile({ onOpenWorkbench }: AsciiSpecCompileProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeFile, setActiveFile] = useState<SpecFileKey>('skill');
  const [inView, setInView] = useState(false);
  const [rendered, setRendered] = useState(SPEC_FILES.skill.content);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const target = SPEC_FILES[activeFile].content;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!inView || reduced) {
      setRendered(target);
      return;
    }

    const totalFrames = 22;
    let frame = 0;
    let rafId = 0;

    const step = () => {
      frame += 1;
      const revealCount = Math.floor(target.length * (frame / totalFrames));
      let out = '';
      for (let i = 0; i < target.length; i += 1) {
        const ch = target[i];
        if (ch === '\n' || ch === ' ') {
          out += ch;
        } else if (i < revealCount) {
          out += ch;
        } else if (i < revealCount + 44) {
          out += SCRAMBLE_CHARS[(i + frame * 3) % SCRAMBLE_CHARS.length];
        } else {
          out += '·';
        }
      }
      setRendered(out);

      if (frame < totalFrames) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setRendered(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeFile, inView]);

  return (
    <section
      ref={containerRef}
      id="specs"
      className="mx-auto w-full max-w-[1120px] border-t border-[#e5e5e1] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <h2 className="font-wordmark text-[34px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[44px]">
              One visual recipe.{' '}
              <span className="text-[#6e6e73]">Three lean files.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#6e6e73]">
              Stop re-explaining margins, borders, and contrast in every prompt. Compile your choices into a compact spec any coding agent follows consistently.
            </p>
          </div>

          <div className="divide-y divide-[#e5e5e1] border-y border-[#e5e5e1]">
            {[
              {
                title: 'Real application sandbox',
                desc: 'Calibrate sidebars, data tables, and settings forms—not generic hero templates.',
              },
              {
                title: 'Mix-and-match Lego presets',
                desc: 'Pair any navigation rail with any card surface, table rhythm, and strict 4/8px density.',
              },
              {
                title: 'Strictly under 150 lines',
                desc: 'Lean SKILL.md output keeps agent context windows fast and focused.',
              },
            ].map((item) => (
              <div key={item.title} className="py-4">
                <div className="text-[14px] font-medium text-[#18181b]">{item.title}</div>
                <p className="mt-1 text-[13.5px] leading-[1.55] text-[#6e6e73]">{item.desc}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenWorkbench}
            className="pressable inline-flex h-10 items-center gap-2 rounded-full bg-[#18181b] px-5 text-[13.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
          >
            <span>Open workbench</span>
            <ArrowUpRight className="h-4 w-4 opacity-80" />
          </button>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#e3e3de] bg-white shadow-[0_18px_46px_-28px_rgba(24,24,27,0.14)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efefec] px-4 py-3">
              <div className="inline-flex rounded-[9px] bg-[#f2f2f0] p-1">
                {(['skill', 'design', 'css'] as const).map((key) => {
                  const active = activeFile === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveFile(key)}
                      className={`pressable font-code rounded-[6px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                        active
                          ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'text-[#6e6e73] hover:text-[#18181b]'
                      }`}
                    >
                      {SPEC_FILES[key].label}
                    </button>
                  );
                })}
              </div>

              <span className="font-code text-[11px] text-[#8a8a90]">
                {SPEC_FILES[activeFile].meta}
              </span>
            </div>

            <div className="bg-[#fafaf9] p-5 sm:p-6">
              <pre className="font-code min-h-[296px] overflow-x-auto whitespace-pre text-[12px] leading-[1.7] text-[#18181b]">
                <code>{rendered}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
