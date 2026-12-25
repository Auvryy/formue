import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_CONFIG } from '../../presets';
import {
  compileDesignMd,
  compileFormueTokensCss,
  compileSkillMd,
  SKILL_MAX_LINES,
} from '../../core/compilers';
import { kitToTasteConfig } from '../../core/schema';
import { getStarterKit } from '../../registry/loadKits';

interface AsciiSpecCompileProps {
  onOpenWorkbench: () => void;
}

type SpecFileKey = 'skill' | 'design' | 'css';

const SCRAMBLE_CHARS = '░▒▓┼─│┌┐└┘▪·';

export function AsciiSpecCompile({ onOpenWorkbench }: AsciiSpecCompileProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeFile, setActiveFile] = useState<SpecFileKey>('skill');
  const [inView, setInView] = useState(false);

  const specFiles = useMemo(() => {
    const flagship = getStarterKit('monochrome-studio');
    const cfg = flagship ? kitToTasteConfig(flagship) : DEFAULT_CONFIG;
    const skillFull = compileSkillMd(cfg, { kitName: flagship?.name ?? 'Monochrome Studio' }).trimEnd();
    const skillLines = skillFull.split('\n').length;
    const designFull = compileDesignMd(cfg, { kitName: flagship?.name ?? 'Monochrome Studio' })
      .trimEnd()
      .split('\n')
      .slice(0, 26)
      .join('\n');
    const tokensFull = compileFormueTokensCss(cfg)
      .trimEnd()
      .split('\n')
      .slice(0, 28)
      .join('\n');

    return {
      skill: {
        label: 'SKILL.md',
        meta: `${skillLines} / ${SKILL_MAX_LINES} lines`,
        content: skillFull,
      },
      design: {
        label: 'DESIGN.md',
        meta: 'Dual-mode hex + WCAG 2.1',
        content: designFull,
      },
      css: {
        label: 'formue-tokens.css',
        meta: 'Tailwind v4 @theme inline',
        content: tokensFull,
      },
    } satisfies Record<SpecFileKey, { label: string; meta: string; content: string }>;
  }, []);

  const [rendered, setRendered] = useState(specFiles.skill.content);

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
    const target = specFiles[activeFile].content;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!inView || reduced) {
      setRendered(target);
      return;
    }

    const totalFrames = 20;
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
  }, [activeFile, inView, specFiles]);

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
            <p className="mt-4 text-[15px] leading-[1.6] text-[#63636b]">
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
                title: 'Strictly under 100 lines',
                desc: 'Zero-hex SKILL.md output keeps agent context windows fast, focused, and dark-mode safe.',
              },
            ].map((item) => (
              <div key={item.title} className="py-4">
                <div className="text-[14px] font-medium text-[#18181b]">{item.title}</div>
                <p className="mt-1 text-[13.5px] leading-[1.55] text-[#63636b]">{item.desc}</p>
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
                      className={`font-code rounded-[6px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                        active
                          ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                          : 'text-[#6e6e73] hover:text-[#18181b]'
                      }`}
                    >
                      {specFiles[key].label}
                    </button>
                  );
                })}
              </div>

              <span className="font-code text-[11px] text-[#6e6e73]">
                {specFiles[activeFile].meta}
              </span>
            </div>

            <div className="max-h-[380px] overflow-auto bg-[#fafaf9] p-5 sm:p-6">
              <pre className="font-code whitespace-pre-wrap break-words text-[12px] leading-[1.68] text-[#18181b]">
                <code>{rendered}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
