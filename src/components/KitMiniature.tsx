import type { CSSProperties } from 'react';
import { getCardPreset, getControlPreset } from '../presets';
import type { TasteKitV1 } from '../core/schema';
import { getReadableOn } from '../core/color';
import { getKitMeta, type KitArchetype } from '../registry/kitMeta';

interface KitMiniatureProps {
  kit: TasteKitV1;
  modeOverride?: 'light' | 'dark';
}

function getSystemSpecimenFont(fontPairing: TasteKitV1['config']['fontPairing']): string {
  if (fontPairing === 'editorial-software') return 'Georgia, "Times New Roman", serif';
  if (fontPairing === 'monograph-instrument') return 'Georgia, serif';
  if (fontPairing === 'tactile-fraunces') return 'Georgia, serif';
  if (fontPairing === 'placard-archivo') return 'system-ui, sans-serif';
  if (fontPairing === 'modern-display') return 'system-ui, sans-serif';
  if (fontPairing === 'technical-plex') return '"JetBrains Mono", ui-monospace, monospace';
  return '"Inter", system-ui, -apple-system, sans-serif';
}

/**
 * Zero-webfont, zero-image architectural miniature rendered strictly from the
 * kit's palette, 6 structural presets, and website archetype silhouette.
 */
export function KitMiniature({ kit, modeOverride }: KitMiniatureProps) {
  const { config } = kit;
  const activeMode = modeOverride ?? config.defaultPreviewMode;
  const c = config.colors[activeMode];
  const cardPreset = getCardPreset(config.card);
  const controlPreset = getControlPreset(config.control);
  const accentFg = getReadableOn(c.accent);
  const archetype: KitArchetype = getKitMeta(kit.slug)?.archetype ?? 'workspace';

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
          boxShadow:
            activeMode === 'dark'
              ? '0 2px 8px rgba(12, 12, 15, 0.35)'
              : '0 2px 6px rgba(24, 24, 27, 0.08)',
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

  const tileFrameStyle: CSSProperties =
    config.card === 'brutalist'
      ? {
          backgroundColor: c.muted,
          border: `1.5px solid ${c.text}`,
          borderRadius: '0px',
          boxShadow: `2px 2px 0 ${c.border}`,
        }
      : config.card === 'minimal-hairline'
        ? {
            backgroundColor: c.muted,
            borderTop: `1px solid ${c.border}`,
            borderRadius: '0px',
          }
        : config.card === 'flat-tint'
          ? {
              backgroundColor: c.muted,
              border: '1px solid transparent',
              borderRadius: `${Math.max(2, scaledCardRadius - 1)}px`,
            }
          : {
              backgroundColor: c.muted,
              border: `1px solid ${c.border}`,
              borderRadius: `${Math.max(2, scaledCardRadius - 1)}px`,
            };

  const rowCount = config.density === 'compact' ? 3 : config.density === 'comfortable' ? 2 : 1;
  const rowGap = config.density === 'compact' ? 4 : config.density === 'comfortable' ? 6 : 8;
  const contentPad = config.density === 'compact' ? 8 : config.density === 'comfortable' ? 10 : 12;
  const specimenFont = getSystemSpecimenFont(config.fontPairing);

  const renderArchetypeBody = () => {
    switch (archetype) {
      case 'storefront':
        return (
          <div className="flex flex-1 flex-col justify-between" style={{ gap: `${rowGap}px` }}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-[11px] font-semibold leading-none tracking-[-0.02em]"
                  style={{ fontFamily: specimenFont, color: c.text }}
                >
                  Aa
                </span>
                <span className="h-1.5 w-10 rounded-full opacity-40" style={{ backgroundColor: c.textMuted }} />
              </div>
              <span
                className="inline-flex h-3 items-center px-1.5 text-[7px] font-medium"
                style={{
                  backgroundColor: c.accent,
                  color: accentFg,
                  borderRadius: `${buttonRadius}px`,
                }}
              >
                +
              </span>
            </div>

            <div className="grid flex-1 grid-cols-3" style={{ gap: `${rowGap}px` }}>
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex min-h-0 flex-col gap-1.5">
                  <div
                    className="relative flex-1 overflow-hidden"
                    style={tileFrameStyle}
                  >
                    <span
                      className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: idx === 1 ? c.accent : c.textMuted,
                        opacity: idx === 1 ? 0.9 : 0.35,
                      }}
                    />
                    <span
                      className="block h-[38%] w-full opacity-25"
                      style={{ backgroundColor: idx === 0 ? c.border : c.surface }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-0.5">
                    <span
                      className="h-1.5 w-8 rounded-full opacity-65"
                      style={{ backgroundColor: c.text }}
                    />
                    <span
                      className="h-1.5 w-4 rounded-full opacity-55"
                      style={{ backgroundColor: idx === 1 ? c.accent : c.textMuted }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'editorial':
        return (
          <div className="mx-auto flex w-[84%] flex-1 flex-col justify-center gap-2">
            <div className="flex items-baseline justify-between gap-2 pb-1.5" style={{ borderBottom: `1px solid ${c.border}` }}>
              <span
                className="text-[18px] font-semibold leading-none tracking-[-0.03em]"
                style={{ fontFamily: specimenFont, color: c.text }}
              >
                Aa
              </span>
              <span
                className="h-1.5 w-10 rounded-full opacity-50"
                style={{ backgroundColor: c.accent }}
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="h-2 w-[88%] rounded-[1px]" style={{ backgroundColor: c.text }} />
              <span className="h-2 w-[62%] rounded-[1px]" style={{ backgroundColor: c.text }} />
            </div>

            <div className="mt-0.5 flex flex-col gap-1">
              <span className="h-1 w-full rounded-full opacity-45" style={{ backgroundColor: c.textMuted }} />
              <span className="h-1 w-[94%] rounded-full opacity-45" style={{ backgroundColor: c.textMuted }} />
              <span className="h-1 w-[78%] rounded-full opacity-45" style={{ backgroundColor: c.textMuted }} />
            </div>

            <div
              className="mt-0.5 flex flex-col gap-1 pl-2"
              style={{ borderLeft: `2px solid ${c.accent}` }}
            >
              <span className="h-1 w-[86%] rounded-full opacity-55" style={{ backgroundColor: c.text }} />
              <span className="h-1 w-[58%] rounded-full opacity-35" style={{ backgroundColor: c.textMuted }} />
            </div>
          </div>
        );

      case 'technical':
        return (
          <div className="flex flex-1 flex-col justify-between" style={{ gap: `${Math.max(4, rowGap)}px` }}>
            {/* Telemetry bar */}
            <div
              className="flex items-center justify-between gap-2 px-2 py-1"
              style={{
                backgroundColor: c.surface,
                border: `1px solid ${c.border}`,
                borderRadius: `${Math.min(4, scaledCardRadius)}px`,
              }}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="text-[10px] font-semibold leading-none tracking-[-0.02em]"
                  style={{ fontFamily: specimenFont, color: c.text }}
                >
                  Aa
                </span>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.success }} />
                <span className="h-1 w-7 rounded-full opacity-55" style={{ backgroundColor: c.textMuted }} />
              </div>
              <div className="flex items-end gap-[2px]">
                {[4, 7, 5, 9, 6, 8].map((h, idx) => (
                  <span
                    key={idx}
                    className="w-1 rounded-[1px]"
                    style={{
                      height: `${h}px`,
                      backgroundColor: idx === 5 ? c.accent : c.border,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Bordered tabular cell matrix */}
            <div
              className="flex flex-1 flex-col overflow-hidden"
              style={{
                backgroundColor: c.surface,
                border: config.card === 'brutalist' ? `1.5px solid ${c.text}` : `1px solid ${c.border}`,
                borderRadius: config.card === 'brutalist' || config.card === 'minimal-hairline' ? '0px' : `${Math.min(4, scaledCardRadius)}px`,
                boxShadow: config.card === 'brutalist' ? `2px 2px 0 ${c.border}` : undefined,
              }}
            >
              <div
                className="grid grid-cols-12 items-center px-2 py-1"
                style={{ backgroundColor: c.muted, borderBottom: `1px solid ${c.border}` }}
              >
                <span className="col-span-5 h-1 w-8 rounded-full opacity-60" style={{ backgroundColor: c.textMuted }} />
                <span className="col-span-4 h-1 w-6 rounded-full opacity-60" style={{ backgroundColor: c.textMuted }} />
                <span className="col-span-3 ml-auto h-1 w-4 rounded-full opacity-60" style={{ backgroundColor: c.textMuted }} />
              </div>

              {[0, 1, 2, 3].map((rIdx) => (
                <div
                  key={rIdx}
                  className="grid flex-1 grid-cols-12 items-center px-2"
                  style={{
                    borderBottom: rIdx < 3 ? `1px solid ${c.border}` : undefined,
                    backgroundColor:
                      config.table === 'zebra-striped' && rIdx % 2 === 1 ? c.muted : 'transparent',
                  }}
                >
                  <div className="col-span-5 flex items-center gap-1 pr-1.5" style={{ borderRight: `1px solid ${c.border}` }}>
                    <span
                      className="h-1.5 rounded-[1px]"
                      style={{
                        width: `${rIdx % 2 === 0 ? 72 : 56}%`,
                        backgroundColor: c.text,
                        opacity: 0.78,
                      }}
                    />
                  </div>
                  <div className="col-span-4 flex items-center px-1.5" style={{ borderRight: `1px solid ${c.border}` }}>
                    <span
                      className="h-1.5 rounded-[1px]"
                      style={{
                        width: `${rIdx === 1 ? 82 : 60}%`,
                        backgroundColor: rIdx === 0 ? c.accent : c.textMuted,
                        opacity: rIdx === 0 ? 0.9 : 0.45,
                      }}
                    />
                  </div>
                  <div className="col-span-3 flex justify-end pl-1.5">
                    <span
                      className="h-1.5 w-4 rounded-[1px]"
                      style={{
                        backgroundColor: rIdx === 2 ? c.warning : c.textMuted,
                        opacity: rIdx === 2 ? 0.85 : 0.4,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'studio':
        return (
          <div className="flex flex-1 flex-col justify-between" style={{ gap: `${rowGap}px` }}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-[12px] font-semibold leading-none tracking-[-0.02em]"
                  style={{ fontFamily: specimenFont, color: c.text }}
                >
                  Aa
                </span>
                <span className="h-1.5 w-11 rounded-full opacity-35" style={{ backgroundColor: c.textMuted }} />
              </div>
              <span
                className="h-1.5 w-5 rounded-full"
                style={{ backgroundColor: c.accent }}
              />
            </div>

            <div className="grid flex-1 grid-cols-12" style={{ gap: `${rowGap}px` }}>
              {/* Primary asymmetric showcase frame */}
              <div
                className="col-span-7 flex min-h-0 flex-col justify-between p-2"
                style={{
                  ...tileFrameStyle,
                  backgroundColor: c.surface,
                }}
              >
                <span className="h-1.5 w-6 rounded-full opacity-35" style={{ backgroundColor: c.textMuted }} />
                <div className="flex flex-col gap-1">
                  <div className="h-6 w-full rounded-[2px] opacity-80" style={{ backgroundColor: c.muted }} />
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="h-1.5 w-10 rounded-full opacity-75" style={{ backgroundColor: c.text }} />
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.accent }} />
                  </div>
                </div>
              </div>

              {/* Two smaller stacked exhibition frames */}
              <div className="col-span-5 flex min-h-0 flex-col" style={{ gap: `${rowGap}px` }}>
                <div className="flex flex-1 flex-col justify-end p-1.5" style={tileFrameStyle}>
                  <span className="h-1.5 w-8 rounded-full opacity-55" style={{ backgroundColor: c.text }} />
                </div>
                <div
                  className="flex flex-1 flex-col justify-between p-1.5"
                  style={{
                    ...tileFrameStyle,
                    backgroundColor: c.surface,
                  }}
                >
                  <span className="h-1 w-4 rounded-full" style={{ backgroundColor: c.accent }} />
                  <span className="h-1.5 w-9 rounded-full opacity-45" style={{ backgroundColor: c.textMuted }} />
                </div>
              </div>
            </div>
          </div>
        );

      case 'workspace':
      default:
        return (
          <>
            {/* Header row with zero-network system Aa type cue + accent CTA pip */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-[11px] font-semibold leading-none tracking-[-0.02em]"
                  style={{ fontFamily: specimenFont, color: c.text }}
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
          </>
        );
    }
  };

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

          {/* Main miniature area varied by website archetype */}
          <div
            className="flex min-w-0 flex-1 flex-col justify-between"
            style={{ padding: `${contentPad}px` }}
          >
            {renderArchetypeBody()}
          </div>
        </div>
      </div>
    </div>
  );
}
