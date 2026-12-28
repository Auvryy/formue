import { useEffect, useMemo, useRef, useState } from 'react';
import {
  findMatchingLookId,
  getColorPalette,
  getFontPairing,
  LOOK_PRESETS,
  type ColorTokens,
  type LookMotifId,
  type LookPreset,
  type TasteConfig,
} from '../presets';

type PolarityFilter = 'light' | 'dark' | 'all';

interface LookGalleryGridProps {
  config: TasteConfig;
  onSelectLook: (look: LookPreset) => void;
}

function LookMotif({ motif, c, isDark }: { motif: LookMotifId; c: ColorTokens; isDark: boolean }) {
  if (motif === 'hairline') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-2.5 top-[42px] space-y-[3px]">
        <span className="block h-[1px] w-full" style={{ backgroundColor: c.text, opacity: 0.45 }} />
        <span className="block h-[1px] w-4/5" style={{ backgroundColor: c.border }} />
      </div>
    );
  }

  if (motif === 'tonal-orb') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute right-2 top-2 bottom-2 w-11">
        <span
          className="absolute right-0 bottom-0.5 h-8 w-8 rounded-full"
          style={{ backgroundColor: c.accent, opacity: isDark ? 0.85 : 0.9 }}
        />
        <span
          className="absolute right-1.5 top-0.5 h-3.5 w-3.5 rounded-full"
          style={{ backgroundColor: c.accent, opacity: 0.42 }}
        />
      </div>
    );
  }

  if (motif === 'bevel-dial') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 top-1/2 h-16 w-16 -translate-y-1/2 rounded-full border-[6px]"
        style={{
          borderColor: c.accent,
          background: `radial-gradient(circle at 30% 30%, ${c.surface}, ${c.bg})`,
          opacity: 0.82,
          boxShadow: isDark
            ? 'inset 0 1px 0 rgba(255,255,255,0.22)'
            : 'inset 0 1px 0 rgba(255,255,255,0.75), 0 2px 6px rgba(24,24,27,0.12)',
        }}
      />
    );
  }

  if (motif === 'brutal-block') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-2.5 h-9 w-9 border-2"
        style={{
          backgroundColor: c.accent,
          borderColor: c.text,
          boxShadow: `3px 3px 0 ${c.text}`,
        }}
      />
    );
  }

  if (motif === 'glass-pane') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute right-2 top-2 bottom-2 w-12">
        <span
          className="absolute right-0 bottom-0 h-8 w-8 rounded-full"
          style={{ backgroundColor: c.accent, opacity: 0.65 }}
        />
        <span
          className="absolute right-2.5 top-1.5 h-10 w-8 rounded-[6px] border"
          style={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.62)',
            borderColor: isDark ? 'rgba(255,255,255,0.24)' : c.border,
          }}
        />
      </div>
    );
  }

  if (motif === 'bento-grid') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute right-2 top-2 bottom-2 grid w-11 grid-cols-2 gap-1">
        <span
          className="col-span-2 rounded-[5px] border"
          style={{ backgroundColor: c.accent, borderColor: 'transparent', opacity: 0.85 }}
        />
        <span className="rounded-[5px] border" style={{ backgroundColor: c.muted, borderColor: c.border }} />
        <span className="rounded-[5px] border" style={{ backgroundColor: c.surface, borderColor: c.border }} />
      </div>
    );
  }

  if (motif === 'clay-pill') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 flex flex-col items-end gap-1.5">
        <span
          className="h-5 w-10 rounded-full"
          style={{
            backgroundColor: c.accent,
            boxShadow: isDark
              ? 'inset 0 2px 3px rgba(255,255,255,0.28), 0 3px 6px rgba(10,10,14,0.45)'
              : 'inset 0 2px 3px rgba(255,255,255,0.55), 0 3px 6px rgba(24,24,27,0.16)',
          }}
        />
        <span
          className="h-4 w-7 rounded-full border"
          style={{
            backgroundColor: c.surface,
            borderColor: c.border,
            boxShadow: '0 2px 4px rgba(24,24,27,0.12)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-2 top-2 bottom-2 flex w-11 flex-col justify-between border p-1 font-code text-[9px] leading-none"
      style={{ borderColor: c.border, backgroundColor: c.surface, color: c.accent }}
    >
      <span>01</span>
      <span className="self-end text-[10px] font-semibold">&gt;_</span>
    </div>
  );
}

export function LookGalleryGrid({ config, onSelectLook }: LookGalleryGridProps) {
  const [polarityFilter, setPolarityFilter] = useState<PolarityFilter>('all');
  const prevPreviewModeRef = useRef(config.previewMode);

  useEffect(() => {
    if (prevPreviewModeRef.current !== config.previewMode) {
      prevPreviewModeRef.current = config.previewMode;
      setPolarityFilter((prev) => (prev === 'all' ? 'all' : config.previewMode));
    }
  }, [config.previewMode]);

  const filteredLooks = useMemo(() => {
    if (polarityFilter === 'all') return LOOK_PRESETS;
    return LOOK_PRESETS.filter((look) => look.polarity === polarityFilter);
  }, [polarityFilter]);

  const activeLookId = useMemo(() => findMatchingLookId(config), [config]);

  return (
    <section aria-label="Visual looks">
      <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-baseline gap-1.5">
          <h2 className="text-[13px] font-semibold text-[#18181b]">Look</h2>
          <span className="font-code text-[11.5px] text-[#63636b]">({filteredLooks.length})</span>
        </div>

        <div
          role="group"
          aria-label="Filter looks by polarity"
          className="inline-flex items-center rounded-full bg-[#f2f2f0] p-0.5"
        >
          {([
            ['light', 'Light'],
            ['dark', 'Dark'],
            ['all', 'All'],
          ] as const).map(([value, label]) => {
            const active = polarityFilter === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setPolarityFilter(value)}
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium cursor-pointer ${
                  active
                    ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.08)]'
                    : 'text-[#63636b] hover:text-[#18181b]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {filteredLooks.map((look) => {
          const palette = getColorPalette(look.paletteId);
          const font = getFontPairing(look.fontPairing);
          const c = palette.colors[look.polarity];
          const active = activeLookId === look.id;
          const chipRadius =
            look.control === 'pill'
              ? 'rounded-full'
              : look.control === 'sharp'
                ? 'rounded-none'
                : 'rounded-[2px]';

          return (
            <button
              key={look.id}
              type="button"
              data-testid={`look-card-${look.id}`}
              aria-label={look.name}
              aria-pressed={active}
              onClick={() => onSelectLook(look)}
              className={`pressable rounded-[10px] border p-1.5 text-left cursor-pointer ${
                active
                  ? 'border-[#18181b] bg-[#f7f7f5] ring-1 ring-[#18181b]'
                  : 'border-[#eaeae7] bg-white hover:border-[#d4d4cf]'
              }`}
            >
              <div
                aria-hidden="true"
                className="relative flex h-[76px] w-full flex-col justify-between overflow-hidden rounded-[7px] border p-2.5"
                style={{ backgroundColor: c.bg, borderColor: c.border }}
              >
                <span
                  className="relative z-10 text-[22px] font-semibold leading-none"
                  style={{
                    fontFamily: font.headingCss,
                    letterSpacing: font.headingTracking,
                    color: c.text,
                  }}
                >
                  Aa
                </span>

                <LookMotif motif={look.motif} c={c} isDark={look.polarity === 'dark'} />

                <div className="relative z-10 space-y-1">
                  <span
                    className="block h-[2px] w-9 rounded-full"
                    style={{ backgroundColor: c.text, opacity: 0.72 }}
                  />
                  <span
                    className="block h-[2px] w-6 rounded-full"
                    style={{ backgroundColor: c.textMuted, opacity: 0.55 }}
                  />
                  <div className="flex items-center gap-1 pt-0.5">
                    <span
                      className={`h-2.5 w-2.5 border ${chipRadius}`}
                      style={{ backgroundColor: c.surface, borderColor: c.border }}
                    />
                    <span
                      className={`h-2.5 w-2.5 border ${chipRadius}`}
                      style={{ backgroundColor: c.text, borderColor: c.border }}
                    />
                    <span
                      className={`h-2.5 w-2.5 border ${chipRadius}`}
                      style={{ backgroundColor: c.accent, borderColor: c.border }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-1.5 truncate px-0.5 text-[12px] font-medium text-[#18181b]">
                {look.name}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
