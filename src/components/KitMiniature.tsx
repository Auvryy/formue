import type { CSSProperties } from 'react';
import { getCardPreset, getControlPreset } from '../presets';
import type { TasteKitV1 } from '../core/schema';
import { getReadableOn } from '../core/color';

interface KitMiniatureProps {
  kit: TasteKitV1;
}

function getSystemSpecimenFont(fontPairing: TasteKitV1['config']['fontPairing']): string {
  if (fontPairing === 'editorial-software') return 'Georgia, "Times New Roman", serif';
  if (fontPairing === 'technical-plex') return '"JetBrains Mono", ui-monospace, monospace';
  return '"Inter", system-ui, -apple-system, sans-serif';
}

/**
 * Zero-webfont data-driven architectural wireframe miniature rendered strictly
 * from the kit's default preview colors and 6 structural presets.
 */
export function KitMiniature({ kit }: KitMiniatureProps) {
  const { config } = kit;
  const c = config.colors[config.defaultPreviewMode];
  const cardPreset = getCardPreset(config.card);
  const controlPreset = getControlPreset(config.control);
  const accentFg = getReadableOn(c.accent);

  const scaledCardRadius =
    config.card === 'brutalist' || config.card === 'minimal-hairline'
      ? 0
      : Math.max(4, Math.round(cardPreset.radiusPx * 0.7));

  const buttonRadius =
    controlPreset.buttonRadiusPx >= 999
      ? 9999
      : Math.max(0, Math.round(controlPreset.buttonRadiusPx * 0.65));

  const cardSurfaceStyle: CSSProperties = (() => {
    switch (config.card) {
      case 'flat-tint':
        return {
          backgroundColor: c.muted,
          border: '1px solid transparent',
          borderRadius: `${scaledCardRadius}px`,
        };
      case 'soft-elevated':
        return {
          backgroundColor: c.surface,
          border: `1px solid ${c.border}`,
          borderRadius: `${scaledCardRadius}px`,
          boxShadow: '0 2px 6px rgba(24, 24, 27, 0.08)',
        };
      case 'brutalist':
        return {
          backgroundColor: c.surface,
          border: `1.5px solid ${c.text}`,
          borderRadius: '0px',
          boxShadow: `2px 2px 0 ${c.border}`,
        };
      case 'minimal-hairline':
        return {
          backgroundColor: 'transparent',
          borderTop: `1px solid ${c.border}`,
          borderRadius: '0px',
        };
      default:
        return {
          backgroundColor: c.surface,
          border: `1px solid ${c.border}`,
          borderRadius: `${scaledCardRadius}px`,
        };
    }
  })();

  const rowCount = config.density === 'compact' ? 3 : config.density === 'comfortable' ? 2 : 1;
  const rowGap = config.density === 'compact' ? 4 : config.density === 'comfortable' ? 6 : 8;
  const contentPad = config.density === 'compact' ? 8 : config.density === 'comfortable' ? 10 : 12;

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#efefec] select-none"
      style={{ backgroundColor: c.bg, color: c.text }}
      aria-hidden="true"
    >
      <div className="flex h-full w-full flex-col">
        {config.sidebar === 'topbar-only' && (
          <div
            className="flex h-[16%] w-full shrink-0 items-center justify-between px-3"
            style={{ backgroundColor: c.surface, borderBottom: `1px solid ${c.border}` }}
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: c.accent }} />
              <span className="h-1.5 w-8 rounded-full opacity-75" style={{ backgroundColor: c.text }} />
              <span className="h-1.5 w-6 rounded-full opacity-35" style={{ backgroundColor: c.textMuted }} />
            </div>
            <span
              className="h-2 w-6"
              style={{ backgroundColor: c.accent, borderRadius: `${buttonRadius}px` }}
            />
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          {config.sidebar === 'flush-left' && (
            <div
              className="flex h-full w-[26%] shrink-0 flex-col gap-1.5 p-2"
              style={{ backgroundColor: c.surface, borderRight: `1px solid ${c.border}` }}
            >
              <div className="mb-1 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: c.accent }} />
                <span className="h-1.5 w-9 rounded-full" style={{ backgroundColor: c.text }} />
              </div>
              <span className="h-2.5 w-full rounded-[3px]" style={{ backgroundColor: c.muted }} />
              <span className="h-1.5 w-4/5 rounded-full opacity-40" style={{ backgroundColor: c.textMuted }} />
              <span className="h-1.5 w-3/5 rounded-full opacity-40" style={{ backgroundColor: c.textMuted }} />
            </div>
          )}

          {config.sidebar === 'floating-rail' && (
            <div className="flex h-full w-[27%] shrink-0 p-1.5">
              <div
                className="flex h-full w-full flex-col gap-1.5 p-2"
                style={{
                  backgroundColor: c.surface,
                  border: `1px solid ${c.border}`,
                  borderRadius: `${Math.max(4, scaledCardRadius)}px`,
                }}
              >
                <div className="mb-0.5 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: c.accent }} />
                  <span className="h-1.5 w-8 rounded-full" style={{ backgroundColor: c.text }} />
                </div>
                <span className="h-2.5 w-full rounded-[3px]" style={{ backgroundColor: c.muted }} />
                <span className="h-1.5 w-3/4 rounded-full opacity-40" style={{ backgroundColor: c.textMuted }} />
              </div>
            </div>
          )}

          {config.sidebar === 'compact-icon' && (
            <div
              className="flex h-full w-[11%] shrink-0 flex-col items-center gap-2 py-2.5"
              style={{ backgroundColor: c.surface, borderRight: `1px solid ${c.border}` }}
            >
              <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: c.accent }} />
              <span className="h-1.5 w-1.5 rounded-[1px]" style={{ backgroundColor: c.text }} />
              <span className="h-1.5 w-1.5 rounded-[1px] opacity-45" style={{ backgroundColor: c.textMuted }} />
              <span className="h-1.5 w-1.5 rounded-[1px] opacity-45" style={{ backgroundColor: c.textMuted }} />
            </div>
          )}

          {/* Main miniature workspace area */}
          <div
            className="flex min-w-0 flex-1 flex-col justify-between"
            style={{ padding: `${contentPad}px` }}
          >
            {/* Header row with zero-network system Aa type cue + accent CTA pip */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-[11px] font-semibold leading-none tracking-[-0.02em]"
                  style={{ fontFamily: getSystemSpecimenFont(config.fontPairing), color: c.text }}
                >
                  Aa
                </span>
                <span className="h-1.5 w-12 rounded-full opacity-35" style={{ backgroundColor: c.textMuted }} />
              </div>
              <span
                className="inline-flex h-3.5 items-center px-2 text-[7px] font-medium"
                style={{
                  backgroundColor: c.accent,
                  color: accentFg,
                  borderRadius: `${buttonRadius}px`,
                }}
              >
                +
              </span>
            </div>

            {/* Density-faithful surface blocks */}
            <div className="mt-2 flex flex-1 flex-col justify-center" style={{ gap: `${rowGap}px` }}>
              {rowCount === 1 ? (
                <div
                  className="flex flex-1 flex-col justify-between p-2.5"
                  style={cardSurfaceStyle}
                >
                  <span className="h-1.5 w-14 rounded-full opacity-50" style={{ backgroundColor: c.textMuted }} />
                  <div className="flex items-end justify-between">
                    <span className="h-3 w-16 rounded-[2px]" style={{ backgroundColor: c.text }} />
                    <span className="h-2 w-8 rounded-full opacity-45" style={{ backgroundColor: c.accent }} />
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2" style={{ gap: `${rowGap}px` }}>
                    {[0, 1].map((idx) => (
                      <div key={idx} className="p-2" style={cardSurfaceStyle}>
                        <span
                          className="block h-1 w-8 rounded-full opacity-45"
                          style={{ backgroundColor: c.textMuted }}
                        />
                        <span
                          className="mt-1.5 block h-2 w-10 rounded-[2px]"
                          style={{ backgroundColor: idx === 0 ? c.text : c.accent }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col" style={{ gap: `${Math.max(2, rowGap - 2)}px` }}>
                    {Array.from({ length: rowCount }).map((_, rIdx) => (
                      <div
                        key={rIdx}
                        className="flex items-center justify-between px-2 py-1"
                        style={{
                          ...cardSurfaceStyle,
                          backgroundColor:
                            config.table === 'zebra-striped' && rIdx % 2 === 1
                              ? c.muted
                              : cardSurfaceStyle.backgroundColor,
                        }}
                      >
                        <span
                          className="h-1.5 w-14 rounded-full opacity-75"
                          style={{ backgroundColor: c.text }}
                        />
                        <span
                          className="h-1.5 w-7 rounded-full opacity-45"
                          style={{ backgroundColor: c.textMuted }}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
