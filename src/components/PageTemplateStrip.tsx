import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_TEMPLATES, type ColorTokens, type PageTemplateId } from '../presets';

interface PageTemplateStripProps {
  activeTemplate: PageTemplateId;
  colors: ColorTokens;
  onSelectTemplate: (id: PageTemplateId) => void;
}

function TemplateThumbnail({ id, c }: { id: PageTemplateId; c: ColorTokens }) {
  const bar = { backgroundColor: c.text, opacity: 0.72 };
  const softBar = { backgroundColor: c.textMuted, opacity: 0.42 };
  const line = { borderColor: c.border };
  const card = { backgroundColor: c.surface, borderColor: c.border };

  return (
    <div
      aria-hidden="true"
      className="relative h-[62px] w-full overflow-hidden rounded-[6px] border p-1.5"
      style={{ backgroundColor: c.bg, borderColor: c.border }}
    >
      {id === 'overview' && (
        <div className="flex h-full gap-1.5">
          <div className="w-[18px] shrink-0 rounded-[3px] border p-1 space-y-1" style={card}>
            <span className="block h-[3px] w-full rounded-full" style={{ backgroundColor: c.accent }} />
            <span className="block h-[2px] w-full rounded-full" style={softBar} />
            <span className="block h-[2px] w-4/5 rounded-full" style={softBar} />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <div className="grid grid-cols-3 gap-1">
              <span className="h-[14px] rounded-[2px] border" style={card} />
              <span className="h-[14px] rounded-[2px] border" style={card} />
              <span className="h-[14px] rounded-[2px] border" style={card} />
            </div>
            <div className="flex flex-1 items-end gap-1 rounded-[3px] border px-1.5 pb-1" style={card}>
              <span className="w-2 rounded-t-[1px]" style={{ height: '42%', backgroundColor: c.muted }} />
              <span className="w-2 rounded-t-[1px]" style={{ height: '65%', backgroundColor: c.accent, opacity: 0.55 }} />
              <span className="w-2 rounded-t-[1px]" style={{ height: '52%', backgroundColor: c.muted }} />
              <span className="w-2 rounded-t-[1px]" style={{ height: '86%', backgroundColor: c.accent }} />
              <span className="w-2 rounded-t-[1px]" style={{ height: '70%', backgroundColor: c.accent, opacity: 0.7 }} />
            </div>
          </div>
        </div>
      )}

      {id === 'storefront' && (
        <div className="flex h-full flex-col gap-1.5">
          <div className="flex items-center justify-between rounded-[3px] border px-1.5 py-0.5" style={card}>
            <span className="h-[2.5px] w-6 rounded-full" style={bar} />
            <span className="h-[4px] w-4 rounded-full" style={{ backgroundColor: c.accent }} />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-0.5 rounded-[3px] border p-0.5" style={card}>
                <span className="flex-1 rounded-[2px]" style={{ backgroundColor: c.muted }} />
                <span className="h-[2px] w-4/5 rounded-full" style={bar} />
              </div>
            ))}
          </div>
        </div>
      )}

      {id === 'inventory' && (
        <div className="flex h-full flex-col gap-1">
          <div className="flex items-center gap-1">
            <span className="h-[7px] w-7 rounded-full" style={{ backgroundColor: c.accent }} />
            <span className="h-[7px] w-6 rounded-full border" style={card} />
            <span className="h-[7px] flex-1 rounded-[3px] border" style={card} />
          </div>
          <div className="flex-1 overflow-hidden rounded-[3px] border" style={card}>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`flex h-[10px] items-center justify-between px-1.5 ${i > 0 ? 'border-t' : ''}`}
                style={line}
              >
                <span className="h-[2px] w-5 rounded-full" style={softBar} />
                <span className="h-[2px] w-7 rounded-full" style={bar} />
                <span
                  className="h-[3.5px] w-3.5 rounded-full"
                  style={{ backgroundColor: i === 2 ? c.warning : c.accent, opacity: 0.85 }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {id === 'tasks' && (
        <div className="grid h-full grid-cols-3 gap-1">
          {[2, 2, 1].map((count, colIdx) => (
            <div
              key={colIdx}
              className="flex flex-col gap-1 rounded-[3px] border p-1"
              style={{ backgroundColor: c.muted, borderColor: c.border }}
            >
              <span className="h-[2px] w-5 rounded-full" style={bar} />
              {Array.from({ length: count }).map((_, k) => (
                <div key={k} className="rounded-[2px] border p-1 space-y-0.5" style={card}>
                  <span className="block h-[2px] w-full rounded-full" style={softBar} />
                  <span
                    className="block h-[2px] w-1/2 rounded-full"
                    style={{ backgroundColor: colIdx === 1 && k === 0 ? c.accent : c.textMuted, opacity: 0.7 }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {id === 'ledger' && (
        <div className="flex h-full flex-col gap-1">
          <div className="grid grid-cols-[1.3fr_1fr] gap-1">
            <div className="rounded-[3px] border p-1 space-y-0.5" style={card}>
              <span className="block h-[2px] w-6 rounded-full" style={softBar} />
              <span className="block h-[5px] w-10 rounded-[1px]" style={{ backgroundColor: c.accent }} />
            </div>
            <div className="rounded-[3px] border p-1 space-y-0.5" style={card}>
              <span className="block h-[2px] w-5 rounded-full" style={softBar} />
              <span className="block h-[5px] w-7 rounded-[1px]" style={bar} />
            </div>
          </div>
          <div className="flex-1 rounded-[3px] border px-1.5 py-1 space-y-1.5" style={card}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="h-[2px] w-9 rounded-full" style={softBar} />
                <span className="h-[2.5px] w-5 rounded-full" style={i === 0 ? { backgroundColor: c.success } : bar} />
              </div>
            ))}
          </div>
        </div>
      )}

      {id === 'pipeline' && (
        <div className="flex h-full flex-col gap-1.5">
          <div className="flex h-[8px] w-full overflow-hidden rounded-full" style={{ backgroundColor: c.muted }}>
            <span className="h-full w-1/4" style={{ backgroundColor: c.accent, opacity: 0.4 }} />
            <span className="h-full w-1/4" style={{ backgroundColor: c.accent, opacity: 0.65 }} />
            <span className="h-full w-1/3" style={{ backgroundColor: c.accent }} />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col justify-between rounded-[3px] border p-1" style={card}>
                <span className="h-[2px] w-8 rounded-full" style={bar} />
                <span className="h-[2.5px] w-5 rounded-full" style={{ backgroundColor: c.accent, opacity: 0.7 }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {id === 'inbox' && (
        <div className="grid h-full grid-cols-[36px_1fr] gap-1">
          <div className="rounded-[3px] border p-1 space-y-1.5" style={card}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-0.5">
                <span
                  className="h-[4px] w-[4px] shrink-0 rounded-full"
                  style={{ backgroundColor: i === 0 ? c.accent : c.muted }}
                />
                <span className="h-[2px] flex-1 rounded-full" style={i === 0 ? bar : softBar} />
              </div>
            ))}
          </div>
          <div className="flex flex-col justify-between rounded-[3px] border p-1.5" style={card}>
            <div className="space-y-1">
              <span className="block h-[7px] w-3/4 rounded-[2px]" style={{ backgroundColor: c.muted }} />
              <span
                className="ml-auto block h-[7px] w-2/3 rounded-[2px]"
                style={{ backgroundColor: c.accent, opacity: 0.88 }}
              />
            </div>
            <span className="block h-[5px] w-full rounded-[2px] border" style={line} />
          </div>
        </div>
      )}

      {id === 'calendar' && (
        <div className="grid h-full grid-cols-5 gap-0.5">
          {[1, 2, 0, 2, 1].map((evCount, dIdx) => (
            <div key={dIdx} className="flex flex-col gap-0.5 rounded-[2px] border p-0.5" style={card}>
              <span className="mx-auto h-[2px] w-2.5 rounded-full" style={softBar} />
              {Array.from({ length: evCount }).map((_, k) => (
                <span
                  key={k}
                  className="h-[11px] w-full rounded-[2px]"
                  style={{
                    backgroundColor: (dIdx + k) % 2 === 0 ? c.accent : c.muted,
                    opacity: (dIdx + k) % 2 === 0 ? 0.8 : 1,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {id === 'docs' && (
        <div className="flex h-full gap-1.5">
          <div className="w-[20px] shrink-0 space-y-1 pt-0.5">
            <span className="block h-[2px] w-full rounded-full" style={{ backgroundColor: c.accent }} />
            <span className="block h-[2px] w-4/5 rounded-full" style={softBar} />
            <span className="block h-[2px] w-full rounded-full" style={softBar} />
            <span className="block h-[2px] w-3/5 rounded-full" style={softBar} />
          </div>
          <div className="flex-1 rounded-[3px] border p-1.5 space-y-1" style={card}>
            <span className="block h-[5px] w-4/5 rounded-[1px]" style={bar} />
            <span className="block h-[2px] w-full rounded-full" style={softBar} />
            <span className="block h-[2px] w-11/12 rounded-full" style={softBar} />
            <span className="block h-[2px] w-3/4 rounded-full" style={softBar} />
            <span className="block h-[10px] w-full rounded-[2px]" style={{ backgroundColor: c.muted }} />
          </div>
        </div>
      )}

      {id === 'settings' && (
        <div className="flex h-full flex-col justify-between rounded-[3px] border p-1.5" style={card}>
          {[true, false, true].map((on, i) => (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex-1 space-y-0.5">
                <span className="block h-[2.5px] w-3/4 rounded-full" style={bar} />
                <span className="block h-[2px] w-1/2 rounded-full" style={softBar} />
              </div>
              <span
                className="flex h-[7px] w-[14px] items-center rounded-full px-[1px]"
                style={{
                  backgroundColor: on ? c.accent : c.muted,
                  justifyContent: on ? 'flex-end' : 'flex-start',
                }}
              >
                <span className="h-[5px] w-[5px] rounded-full" style={{ backgroundColor: c.surface }} />
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PageTemplateStrip({
  activeTemplate,
  colors,
  onSelectTemplate,
}: PageTemplateStripProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollBounds = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollBounds();
    const onResize = () => updateScrollBounds();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const activeEl = el.querySelector(`[data-testid="template-card-${activeTemplate}"]`) as HTMLElement | null;
    if (activeEl) {
      const left = activeEl.offsetLeft;
      const right = left + activeEl.offsetWidth;
      if (left < el.scrollLeft + 4) {
        el.scrollTo({ left: Math.max(0, left - 4), behavior: 'smooth' });
      } else if (right > el.scrollLeft + el.clientWidth - 4) {
        el.scrollTo({ left: right - el.clientWidth + 8, behavior: 'smooth' });
      }
    }
    const timer = window.setTimeout(updateScrollBounds, 260);
    return () => window.clearTimeout(timer);
  }, [activeTemplate]);

  const scrollStrip = (direction: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: direction * 224, behavior: 'smooth' });
  };

  return (
    <section aria-label="Page templates">
      <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-baseline gap-1.5">
          <h2 className="text-[13px] font-semibold text-[#18181b]">Page template</h2>
          <span className="font-code text-[11.5px] text-[#63636b]">({PAGE_TEMPLATES.length})</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Scroll templates left"
            disabled={!canScrollLeft}
            onClick={() => scrollStrip(-1)}
            className="pressable inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4] disabled:opacity-35 disabled:cursor-default cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Scroll templates right"
            disabled={!canScrollRight}
            onClick={() => scrollStrip(1)}
            className="pressable inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4] disabled:opacity-35 disabled:cursor-default cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onScroll={updateScrollBounds}
        className="fm-no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1"
      >
        {PAGE_TEMPLATES.map((tpl) => {
          const active = activeTemplate === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              data-testid={`template-card-${tpl.id}`}
              aria-pressed={active}
              onClick={() => onSelectTemplate(tpl.id)}
              className={`pressable w-[108px] shrink-0 snap-start rounded-[10px] border p-1.5 text-left cursor-pointer ${
                active
                  ? 'border-[#18181b] bg-[#f7f7f5] ring-1 ring-[#18181b]'
                  : 'border-[#eaeae7] bg-white hover:border-[#d4d4cf]'
              }`}
            >
              <TemplateThumbnail id={tpl.id} c={colors} />
              <div className="mt-1.5 truncate px-0.5 text-[12px] font-medium text-[#18181b]">
                {tpl.shortLabel}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
