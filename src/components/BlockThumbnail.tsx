import type { CSSProperties, ReactNode } from 'react';
import type { ColorTokens } from '../presets/types';

export interface BlockThumbnailProps {
  variantId: string;
  colors: ColorTokens;
  cardRadiusPx: number;
  buttonRadiusPx: number;
  compact?: boolean;
  className?: string;
}

function getContrastingInk(hex: string): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return '#F8F8F7';
  }
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.55 ? '#141416' : '#F8F8F7';
}

function clampRadius(value: number, max: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 999) return 999;
  return Math.min(value, max);
}

function Bar({
  color,
  className = '',
  style,
}: {
  color: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`block rounded-[1.5px] shrink-0 ${className}`}
      style={{ backgroundColor: color, ...style }}
    />
  );
}

export function BlockThumbnail({
  variantId,
  colors,
  cardRadiusPx,
  buttonRadiusPx,
  compact = false,
  className = '',
}: BlockThumbnailProps) {
  const cRad = clampRadius(cardRadiusPx, 7);
  const bRad = clampRadius(buttonRadiusPx, 999);
  const btnRad = bRad >= 999 ? 999 : Math.min(bRad, 6);
  const iRad = Math.min(cRad, 5);
  const onAccent = getContrastingInk(colors.accent);
  const hairline = colors.border;
  const inkSoft = colors.textMuted;

  let body: ReactNode;

  switch (variantId) {
    // 1. Heroes & Headers
    case 'heroes:editorial-split':
      body = (
        <div
          className="grid h-full w-full grid-cols-[2fr_3fr] items-center gap-2 p-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div className="flex flex-col gap-1.5 min-w-0">
            <Bar color={inkSoft} className="h-[2.5px] w-6 opacity-70" />
            <div className="flex flex-col gap-1">
              <Bar color={colors.text} className="h-[4px] w-full" />
              <Bar color={colors.text} className="h-[4px] w-4/5" />
            </div>
            <Bar color={inkSoft} className="h-[2px] w-full opacity-55" />
            <div className="flex items-center gap-1 pt-0.5">
              <span
                className="h-[7px] w-7 shrink-0"
                style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
              />
              <Bar color={inkSoft} className="h-[2.5px] w-4 opacity-70" />
            </div>
          </div>
          <div
            className="relative h-full w-full overflow-hidden border"
            style={{
              backgroundColor: colors.muted,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <div
              className="absolute bottom-0 right-1.5 h-[62%] w-[52%] rounded-t-[2px]"
              style={{ backgroundColor: colors.surface, border: `1px solid ${hairline}`, borderBottom: 0 }}
            />
            <div
              className="absolute left-2 top-2 h-2.5 w-2.5 rounded-full opacity-75"
              style={{ backgroundColor: colors.accent }}
            />
          </div>
        </div>
      );
      break;

    case 'heroes:centered-monograph':
      body = (
        <div
          className="flex h-full w-full flex-col items-center justify-between px-3 py-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div className="flex flex-col items-center gap-[3px]">
            <Bar color={colors.text} className="h-[3px] w-12" />
            <Bar color={inkSoft} className="h-[2px] w-8 opacity-65" />
          </div>
          <div
            className="relative flex aspect-[4/5] h-[54%] items-center justify-center border"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: Math.min(cRad, 2),
            }}
          >
            <div
              className="h-[68%] w-[64%]"
              style={{ backgroundColor: colors.muted }}
            />
            <Bar
              color={colors.text}
              className="absolute bottom-1.5 h-[2px] w-3 opacity-60"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Bar color={colors.text} className="h-[2px] w-4" />
            <span className="h-[6px] w-px" style={{ backgroundColor: hairline }} />
            <Bar color={inkSoft} className="h-[2px] w-4" />
          </div>
        </div>
      );
      break;

    case 'heroes:poster-band':
      body = (
        <div className="flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: colors.surface }}>
          <div
            className="flex flex-[4.3] flex-col justify-between px-2.5 py-2"
            style={{ backgroundColor: colors.accent }}
          >
            <div className="flex flex-col gap-1">
              <Bar color={onAccent} className="h-[4px] w-4/5 opacity-95" />
              <Bar color={onAccent} className="h-[4px] w-3/5 opacity-85" />
            </div>
            <div
              className="inline-flex w-fit items-center gap-1 rounded-full px-1.5 py-[3px]"
              style={{ backgroundColor: onAccent === '#141416' ? 'rgba(20,20,22,0.14)' : 'rgba(248,248,247,0.22)' }}
            >
              <Bar color={onAccent} className="h-[2px] w-4 opacity-90" />
              <span
                className="h-[5px] w-5 rounded-full"
                style={{ backgroundColor: onAccent, opacity: 0.9 }}
              />
              <span
                className="h-[5px] w-4 rounded-full"
                style={{ backgroundColor: onAccent, opacity: 0.55 }}
              />
            </div>
          </div>
          <div
            className="flex flex-[1] items-center justify-between px-2.5 border-t"
            style={{ backgroundColor: colors.text, borderColor: hairline }}
          >
            <Bar color={colors.bg} className="h-[2px] w-8 opacity-75" />
            <Bar color={colors.bg} className="h-[2px] w-3 opacity-50" />
          </div>
        </div>
      );
      break;

    case 'heroes:utility-header':
      body = (
        <div className="flex h-full w-full flex-col" style={{ backgroundColor: colors.bg }}>
          <div
            className="flex items-center justify-between gap-2 border-b px-2.5 py-2"
            style={{ backgroundColor: colors.surface, borderColor: hairline }}
          >
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-[2px] shrink-0"
                  style={{ backgroundColor: colors.accent }}
                />
                <Bar color={colors.text} className="h-[3.5px] w-11" />
              </div>
              <div className="flex items-center gap-1">
                <Bar color={inkSoft} className="h-[2px] w-5 opacity-70" />
                <span className="h-[2px] w-[2px] rounded-full" style={{ backgroundColor: inkSoft }} />
                <Bar color={inkSoft} className="h-[2px] w-4 opacity-55" />
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span
                className="h-[8px] w-5 border"
                style={{ borderColor: hairline, backgroundColor: colors.bg, borderRadius: btnRad }}
              />
              <span
                className="h-[8px] w-6"
                style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
              />
            </div>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1.5 p-2">
            <div className="rounded-[2px] border opacity-55" style={{ borderColor: hairline, backgroundColor: colors.surface }} />
            <div className="col-span-2 rounded-[2px] border opacity-45" style={{ borderColor: hairline, backgroundColor: colors.muted }} />
          </div>
        </div>
      );
      break;

    // 2. Product & Catalog Cards
    case 'product-card:editorial-portrait':
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div className="flex h-full w-[52%] flex-col gap-1">
            <div
              className="relative flex-1 w-full overflow-hidden border"
              style={{
                backgroundColor: colors.muted,
                borderColor: hairline,
                borderRadius: cRad,
              }}
            >
              <div
                className="absolute inset-x-[24%] bottom-[16%] top-[20%] rounded-[2px]"
                style={{ backgroundColor: colors.surface, border: `1px solid ${hairline}` }}
              />
            </div>
            <div
              className="flex items-center justify-between border-t pt-[3px]"
              style={{ borderColor: hairline }}
            >
              <Bar color={colors.text} className="h-[2.5px] w-8" />
              <Bar color={inkSoft} className="h-[2.5px] w-3.5" />
            </div>
          </div>
        </div>
      );
      break;

    case 'product-card:saas-catalog':
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-full w-[76%] flex-col justify-between border p-1.5"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-3 w-3 shrink-0"
                  style={{ backgroundColor: colors.accent, borderRadius: Math.min(btnRad, 3) }}
                />
                <Bar color={colors.text} className="h-[3px] w-10" />
              </div>
              <Bar color={inkSoft} className="h-[2px] w-full opacity-65" />
              <Bar color={inkSoft} className="h-[2px] w-3/4 opacity-50" />
            </div>
            <div
              className="flex items-center justify-between border-t pt-1"
              style={{ borderColor: hairline }}
            >
              <Bar color={colors.text} className="h-[3px] w-5" />
              <span
                className="h-[6px] w-6"
                style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
              />
            </div>
          </div>
        </div>
      );
      break;

    case 'product-card:horizontal-row':
      body = (
        <div
          className="flex h-full w-full items-center justify-center px-2 py-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-[32px] w-full items-center gap-2 border px-1.5"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <span
              className="h-5 w-5 shrink-0 border"
              style={{
                backgroundColor: colors.muted,
                borderColor: hairline,
                borderRadius: Math.min(iRad, 4),
              }}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Bar color={colors.text} className="h-[3px] w-4/5" />
              <Bar color={inkSoft} className="h-[2px] w-3/5 opacity-60" />
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Bar color={colors.text} className="h-[2.5px] w-4" />
              <span
                className="h-[7px] w-5"
                style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
              />
            </div>
          </div>
        </div>
      );
      break;

    case 'product-card:alabaster-tile':
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="relative flex h-full w-[78%] items-center justify-center"
            style={{ backgroundColor: colors.muted }}
          >
            {/* Vertical rotated micro-tag top-left */}
            <div
              className="absolute left-[5px] top-[12px] flex -rotate-90 items-center origin-center"
            >
              <Bar color={inkSoft} className="h-[2px] w-4" />
            </div>
            {/* Quick-add circle icon top-right */}
            <span
              className="absolute right-1.5 top-1.5 flex h-3 w-3 items-center justify-center rounded-full border"
              style={{ borderColor: hairline, backgroundColor: colors.surface }}
            >
              <span className="h-[1px] w-[5px]" style={{ backgroundColor: colors.text }} />
              <span className="absolute h-[5px] w-[1px]" style={{ backgroundColor: colors.text }} />
            </span>
            {/* Minimal centered object silhouette */}
            <div className="flex flex-col items-center">
              <span
                className="h-2 w-2 rounded-t-[1px]"
                style={{ backgroundColor: colors.text, opacity: 0.75 }}
              />
              <span
                className="h-5 w-4 rounded-[1px]"
                style={{ backgroundColor: colors.surface, border: `1px solid ${hairline}` }}
              />
              <span
                className="mt-[2px] h-[2px] w-6 rounded-full opacity-20"
                style={{ backgroundColor: colors.text }}
              />
            </div>
          </div>
        </div>
      );
      break;

    case 'product-card:swiss-index':
      body = (
        <div
          className="flex h-full w-full items-center justify-center px-3 py-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-full w-[72%] flex-col justify-between pt-1.5 pb-1"
            style={{ borderTop: `1.5px solid ${colors.text}` }}
          >
            <div className="flex flex-1 items-center justify-center">
              <div
                className="h-[62%] w-[46%]"
                style={{ backgroundColor: colors.muted, border: `1px solid ${hairline}` }}
              />
            </div>
            <div className="flex flex-col gap-[2px]">
              <Bar color={colors.text} className="h-[2.5px] w-10" />
              <Bar color={inkSoft} className="h-[2px] w-7 opacity-70" />
              <Bar color={inkSoft} className="h-[2px] w-4 opacity-50" />
            </div>
          </div>
        </div>
      );
      break;

    // 3. Dashboard KPIs & Feeds
    case 'kpi-activity:minimal-kpi':
      body = (
        <div
          className="grid h-full w-full grid-cols-3 items-center gap-2 px-2.5 py-2"
          style={{ backgroundColor: colors.bg }}
        >
          {[
            { w: 'w-4/5', d: colors.success },
            { w: 'w-3/5', d: colors.textMuted },
            { w: 'w-full', d: colors.accent },
          ].map((item, i) => (
            <div
              key={i}
              className="flex flex-col gap-1.5 pt-1.5"
              style={{ borderTop: `1px solid ${hairline}` }}
            >
              <Bar color={inkSoft} className="h-[2px] w-3/5 opacity-65" />
              <Bar color={colors.text} className={`h-[5px] ${item.w}`} />
              <Bar color={item.d} className="h-[2px] w-1/2 opacity-85" />
            </div>
          ))}
        </div>
      );
      break;

    case 'kpi-activity:card-spark-kpi':
      body = (
        <div
          className="flex h-full w-full items-center justify-center px-3 py-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-full w-full flex-col justify-between border p-2"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <Bar color={inkSoft} className="h-[2px] w-8 opacity-65" />
                <Bar color={colors.text} className="h-[6px] w-12" />
              </div>
              <span
                className="h-[6px] w-5 rounded-full"
                style={{ backgroundColor: colors.success, opacity: 0.35 }}
              />
            </div>
            <div
              className="h-[5px] w-full overflow-hidden rounded-full"
              style={{ backgroundColor: colors.muted }}
            >
              <div
                className="h-full w-[68%] rounded-full"
                style={{ backgroundColor: colors.accent }}
              />
            </div>
          </div>
        </div>
      );
      break;

    case 'kpi-activity:activity-feed':
      body = (
        <div
          className="flex h-full w-full flex-col justify-center px-2.5 py-1.5"
          style={{ backgroundColor: colors.surface }}
        >
          {[colors.accent, colors.success, inkSoft].map((dotColor, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 py-[5px]"
              style={{ borderBottom: i < 2 ? `1px solid ${hairline}` : 'none' }}
            >
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: dotColor }}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <Bar color={colors.text} className={`h-[2.5px] ${i === 1 ? 'w-3/4' : 'w-4/5'}`} />
                  <Bar color={inkSoft} className="h-[2px] w-1/2 opacity-60" />
                </div>
              </div>
              <Bar color={inkSoft} className="h-[2px] w-4 opacity-55" />
            </div>
          ))}
        </div>
      );
      break;

    case 'kpi-activity:bento-summary':
      body = (
        <div
          className="grid h-full w-full grid-cols-[2fr_1fr] gap-1.5 p-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex flex-col justify-between border p-1.5"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <div className="flex flex-col gap-1">
              <Bar color={inkSoft} className="h-[2px] w-7 opacity-65" />
              <Bar color={colors.text} className="h-[6px] w-11" />
            </div>
            <div className="flex items-end gap-[3px] h-4">
              {[38, 62, 48, 86, 100].map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-[1px]"
                  style={{
                    height: `${h}%`,
                    backgroundColor: i === 4 ? colors.accent : colors.muted,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            {[colors.text, colors.success].map((barC, i) => (
              <div
                key={i}
                className="flex flex-1 flex-col justify-center gap-1 border px-1.5"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: hairline,
                  borderRadius: cRad,
                }}
              >
                <Bar color={inkSoft} className="h-[2px] w-4 opacity-65" />
                <Bar color={barC} className="h-[3.5px] w-6" />
              </div>
            ))}
          </div>
        </div>
      );
      break;

    // 4. Search Bars & Filters
    case 'search-toolbar:command-search':
      body = (
        <div
          className="flex h-full w-full items-center justify-center px-2.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-[22px] w-full items-center gap-1.5 border px-2"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.accent,
              borderRadius: iRad,
            }}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border-[1.25px]"
              style={{ borderColor: inkSoft }}
            />
            <Bar color={inkSoft} className="h-[2.5px] flex-1 max-w-[52%] opacity-60" />
            <span
              className="ml-auto h-[10px] w-5 border"
              style={{
                backgroundColor: colors.muted,
                borderColor: hairline,
                borderRadius: 2,
              }}
            />
          </div>
        </div>
      );
      break;

    case 'search-toolbar:segmented-toolbar':
      body = (
        <div
          className="flex h-full w-full items-center justify-center px-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex w-full items-center justify-between gap-2 pb-2"
            style={{ borderBottom: `1px solid ${hairline}` }}
          >
            <div
              className="flex items-center gap-0.5 p-[2px]"
              style={{ backgroundColor: colors.muted, borderRadius: btnRad }}
            >
              <span
                className="h-[10px] w-5"
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: btnRad >= 999 ? 999 : Math.max(btnRad - 1, 1),
                }}
              />
              <span className="h-[10px] w-4" />
              <span className="h-[10px] w-4" />
            </div>
            <div className="flex items-center gap-1">
              <span
                className="h-[12px] w-6 border"
                style={{ backgroundColor: colors.surface, borderColor: hairline, borderRadius: iRad }}
              />
              <span
                className="h-[12px] w-3.5 border"
                style={{ backgroundColor: colors.surface, borderColor: hairline, borderRadius: iRad }}
              />
            </div>
          </div>
        </div>
      );
      break;

    case 'search-toolbar:active-chip-bar':
      body = (
        <div
          className="flex h-full w-full flex-wrap content-center items-center gap-1 px-2.5"
          style={{ backgroundColor: colors.bg }}
        >
          {['w-8', 'w-10', 'w-7'].map((w, i) => (
            <span
              key={i}
              className={`inline-flex h-[12px] ${w} items-center justify-between gap-1 rounded-full border px-1.5`}
              style={{ backgroundColor: colors.muted, borderColor: hairline }}
            >
              <Bar color={colors.text} className="h-[2px] flex-1 opacity-75" />
              <span className="h-[3px] w-[3px] rounded-full opacity-55" style={{ backgroundColor: inkSoft }} />
            </span>
          ))}
          <Bar color={colors.accent} className="h-[2px] w-5 ml-0.5" />
        </div>
      );
      break;

    // 5. Button Systems
    case 'buttons:solid-outline':
      body = (
        <div
          className="flex h-full w-full items-center justify-center gap-2 px-3"
          style={{ backgroundColor: colors.bg }}
        >
          <span
            className="flex h-[18px] flex-1 max-w-[42%] items-center justify-center px-2"
            style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
          >
            <Bar color={onAccent} className="h-[2.5px] w-8 opacity-95" />
          </span>
          <span
            className="flex h-[18px] flex-1 max-w-[42%] items-center justify-center border px-2"
            style={{ backgroundColor: colors.surface, borderColor: hairline, borderRadius: btnRad }}
          >
            <Bar color={colors.text} className="h-[2.5px] w-8 opacity-80" />
          </span>
        </div>
      );
      break;

    case 'buttons:ghost-danger':
      body = (
        <div
          className="flex h-full w-full items-center justify-center gap-2 px-3"
          style={{ backgroundColor: colors.bg }}
        >
          <span
            className="flex h-[18px] flex-1 max-w-[40%] items-center justify-center px-2"
            style={{ borderRadius: btnRad }}
          >
            <Bar color={inkSoft} className="h-[2.5px] w-7 opacity-85" />
          </span>
          <span
            className="flex h-[18px] flex-1 max-w-[42%] items-center justify-center border px-2"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.danger,
              borderRadius: btnRad,
            }}
          >
            <Bar color={colors.danger} className="h-[2.5px] w-8" />
          </span>
        </div>
      );
      break;

    case 'buttons:icon-button':
      body = (
        <div
          className="flex h-full w-full items-center justify-center gap-2 px-3"
          style={{ backgroundColor: colors.bg }}
        >
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className="relative flex h-[22px] w-[22px] items-center justify-center border"
              style={{
                backgroundColor: colors.surface,
                borderColor: idx === 1 ? colors.accent : hairline,
                borderRadius: btnRad,
              }}
            >
              {idx === 0 && (
                <>
                  <span className="h-[1.5px] w-2" style={{ backgroundColor: colors.text }} />
                  <span className="absolute h-2 w-[1.5px]" style={{ backgroundColor: colors.text }} />
                </>
              )}
              {idx === 1 && (
                <span className="flex flex-col gap-[2px]">
                  <span className="h-[1.5px] w-2.5" style={{ backgroundColor: colors.accent }} />
                  <span className="h-[1.5px] w-1.5" style={{ backgroundColor: colors.accent }} />
                </span>
              )}
              {idx === 2 && (
                <span className="flex items-center gap-[2px]">
                  <span className="h-[2px] w-[2px] rounded-full" style={{ backgroundColor: inkSoft }} />
                  <span className="h-[2px] w-[2px] rounded-full" style={{ backgroundColor: inkSoft }} />
                  <span className="h-[2px] w-[2px] rounded-full" style={{ backgroundColor: inkSoft }} />
                </span>
              )}
            </span>
          ))}
        </div>
      );
      break;

    // 6. Headers & Footers
    case 'headers-footers:minimal-header':
      body = (
        <div className="flex h-full w-full flex-col" style={{ backgroundColor: colors.bg }}>
          <div
            className="flex h-[18px] w-full items-center justify-between border-b px-2"
            style={{ backgroundColor: colors.surface, borderColor: hairline }}
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-[2px]"
                style={{ backgroundColor: colors.text }}
              />
              <div className="flex items-center gap-1">
                <Bar color={inkSoft} className="h-[2px] w-3.5 opacity-75" />
                <Bar color={inkSoft} className="h-[2px] w-3.5 opacity-55" />
                <Bar color={inkSoft} className="h-[2px] w-3.5 opacity-55" />
              </div>
            </div>
            <span
              className="h-[8px] w-5"
              style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
            />
          </div>
          <div className="flex-1 p-2 opacity-30">
            <div className="h-full w-full rounded-[2px] border border-dashed" style={{ borderColor: hairline }} />
          </div>
        </div>
      );
      break;

    case 'headers-footers:editorial-footer':
      body = (
        <div className="flex h-full w-full flex-col justify-end" style={{ backgroundColor: colors.bg }}>
          <div
            className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-2 border-t px-2.5 py-2"
            style={{ backgroundColor: colors.surface, borderColor: hairline }}
          >
            <div className="flex flex-col gap-1">
              <span className="h-2 w-2 rounded-[1.5px]" style={{ backgroundColor: colors.text }} />
              <Bar color={inkSoft} className="h-[1.5px] w-full opacity-55" />
              <Bar color={inkSoft} className="h-[1.5px] w-3/4 opacity-45" />
            </div>
            {[0, 1, 2].map((col) => (
              <div key={col} className="flex flex-col gap-[3px]">
                <Bar color={colors.text} className="h-[2px] w-3/4 opacity-80" />
                <Bar color={inkSoft} className="h-[1.5px] w-full opacity-55" />
                <Bar color={inkSoft} className="h-[1.5px] w-4/5 opacity-45" />
                <Bar color={inkSoft} className="h-[1.5px] w-3/5 opacity-40" />
              </div>
            ))}
          </div>
        </div>
      );
      break;

    case 'headers-footers:app-status-bar':
      body = (
        <div className="flex h-full w-full flex-col justify-end" style={{ backgroundColor: colors.bg }}>
          <div className="flex-1 p-2 opacity-30">
            <div className="h-full w-full rounded-[2px] border border-dashed" style={{ borderColor: hairline }} />
          </div>
          <div
            className="flex h-[14px] w-full items-center justify-between border-t px-2"
            style={{ backgroundColor: colors.muted, borderColor: hairline }}
          >
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.success }} />
              <Bar color={inkSoft} className="h-[2px] w-6" />
            </div>
            <Bar color={inkSoft} className="h-[2px] w-5 opacity-55" />
            <span
              className="h-[6px] w-4 border"
              style={{ borderColor: hairline, backgroundColor: colors.surface, borderRadius: 2 }}
            />
          </div>
        </div>
      );
      break;

    // 7. Pricing & Plan Cards
    case 'pricing:flat-two-col':
      body = (
        <div
          className="grid h-full w-full grid-cols-2 gap-1.5 p-2"
          style={{ backgroundColor: colors.bg }}
        >
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between border p-1.5"
              style={{
                backgroundColor: colors.surface,
                borderColor: hairline,
                borderRadius: cRad,
              }}
            >
              <div className="flex flex-col gap-1">
                <Bar color={inkSoft} className="h-[2px] w-5 opacity-70" />
                <Bar color={colors.text} className="h-[4px] w-7" />
                <Bar color={inkSoft} className="h-[1.5px] w-full opacity-45" />
                <Bar color={inkSoft} className="h-[1.5px] w-4/5 opacity-45" />
              </div>
              <span
                className="h-[6px] w-full border"
                style={{
                  backgroundColor: idx === 1 ? colors.muted : colors.bg,
                  borderColor: hairline,
                  borderRadius: btnRad,
                }}
              />
            </div>
          ))}
        </div>
      );
      break;

    case 'pricing:featured-ink':
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-full w-[66%] flex-col justify-between p-1.5"
            style={{
              backgroundColor: colors.surface,
              border: `1.5px solid ${colors.text}`,
              borderRadius: cRad,
            }}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <Bar color={colors.text} className="h-[2.5px] w-6" />
                <span
                  className="h-[5px] w-6 rounded-full"
                  style={{ backgroundColor: colors.text }}
                />
              </div>
              <Bar color={colors.text} className="h-[5px] w-9" />
              <Bar color={inkSoft} className="h-[1.5px] w-full opacity-55" />
              <Bar color={inkSoft} className="h-[1.5px] w-3/4 opacity-50" />
            </div>
            <span
              className="h-[7px] w-full"
              style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
            />
          </div>
        </div>
      );
      break;

    case 'pricing:horizontal-plans':
      body = (
        <div
          className="flex h-full w-full flex-col justify-center px-2 py-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div style={{ borderTop: `1px solid ${hairline}`, borderBottom: `1px solid ${hairline}` }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 py-[5px]"
                style={{ borderBottom: i < 2 ? `1px solid ${hairline}` : 'none' }}
              >
                <Bar color={colors.text} className="h-[2.5px] w-9" />
                <Bar color={inkSoft} className="h-[2.5px] w-5 opacity-75" />
                <span
                  className="h-[7px] w-6"
                  style={{
                    backgroundColor: i === 1 ? colors.accent : colors.muted,
                    borderRadius: btnRad,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      );
      break;

    case 'pricing:studio-retainer':
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="grid h-full w-full grid-cols-[3fr_2fr] items-center border"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <div className="flex flex-col gap-1.5 p-2">
              <Bar color={colors.text} className="h-[3.5px] w-12" />
              <div className="grid grid-cols-2 gap-1">
                {[0, 1, 2, 3].map((d) => (
                  <Bar key={d} color={inkSoft} className="h-[2px] w-full opacity-55" />
                ))}
              </div>
            </div>
            <div
              className="flex h-full flex-col justify-center gap-1.5 border-l p-2"
              style={{ borderColor: hairline }}
            >
              <Bar color={colors.text} className="h-[4.5px] w-8" />
              <Bar color={inkSoft} className="h-[2px] w-6 opacity-60" />
              <span
                className="h-[7px] w-full"
                style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
              />
            </div>
          </div>
        </div>
      );
      break;

    // 8. Forms, Auth & Empty States
    case 'forms-states:stacked-form':
      body = (
        <div
          className="flex h-full w-full flex-col justify-center gap-1.5 px-3 py-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div className="flex flex-col gap-[2px]">
            <Bar color={colors.text} className="h-[2px] w-6 opacity-80" />
            <span
              className="h-[9px] w-full border"
              style={{ backgroundColor: colors.surface, borderColor: hairline, borderRadius: iRad }}
            />
          </div>
          <div className="flex flex-col gap-[2px]">
            <Bar color={colors.text} className="h-[2px] w-8 opacity-80" />
            <span
              className="h-[9px] w-full border"
              style={{ backgroundColor: colors.surface, borderColor: colors.danger, borderRadius: iRad }}
            />
          </div>
          <div className="flex justify-end gap-1 pt-0.5">
            <span
              className="h-[7px] w-5 border"
              style={{ backgroundColor: colors.surface, borderColor: hairline, borderRadius: btnRad }}
            />
            <span
              className="h-[7px] w-7"
              style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
            />
          </div>
        </div>
      );
      break;

    case 'forms-states:auth-shell':
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-1.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-full w-[58%] flex-col items-center justify-center gap-1 border px-2 py-1"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: colors.text }} />
            <span
              className="h-[7px] w-full border"
              style={{ backgroundColor: colors.bg, borderColor: hairline, borderRadius: btnRad }}
            />
            <div className="flex w-full items-center gap-1">
              <span className="h-px flex-1" style={{ backgroundColor: hairline }} />
              <span className="h-[2px] w-[2px] rounded-full" style={{ backgroundColor: inkSoft }} />
              <span className="h-px flex-1" style={{ backgroundColor: hairline }} />
            </div>
            <span
              className="h-[7px] w-full border"
              style={{ backgroundColor: colors.bg, borderColor: hairline, borderRadius: iRad }}
            />
            <span
              className="h-[7px] w-full"
              style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
            />
          </div>
        </div>
      );
      break;

    case 'forms-states:empty-state':
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex h-full w-full flex-col items-start justify-center gap-1.5 border border-dashed px-3"
            style={{
              backgroundColor: colors.muted,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <span
              className="h-3 w-3 rounded-[2px] border"
              style={{ backgroundColor: colors.surface, borderColor: hairline }}
            />
            <div className="flex w-full flex-col gap-[2px]">
              <Bar color={colors.text} className="h-[2.5px] w-2/3 opacity-80" />
              <Bar color={inkSoft} className="h-[2px] w-1/2 opacity-55" />
            </div>
            <span
              className="h-[7px] w-8"
              style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
            />
          </div>
        </div>
      );
      break;

    // 9. Alerts, Banners & Overlays
    case 'overlays-feedback:inline-alert':
      body = (
        <div
          className="flex h-full w-full items-center justify-center px-2.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex w-full items-start gap-2 px-2 py-2"
            style={{
              backgroundColor: colors.muted,
              borderLeft: `3px solid ${colors.accent}`,
              borderRadius: `0 ${iRad}px ${iRad}px 0`,
            }}
          >
            <span
              className="mt-[1px] h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: colors.accent }}
            />
            <div className="flex flex-1 flex-col gap-1">
              <Bar color={colors.text} className="h-[2.5px] w-3/4" />
              <Bar color={inkSoft} className="h-[2px] w-full opacity-65" />
            </div>
          </div>
        </div>
      );
      break;

    case 'overlays-feedback:top-banner':
      body = (
        <div className="flex h-full w-full flex-col" style={{ backgroundColor: colors.bg }}>
          <div
            className="flex h-[15px] w-full items-center justify-between border-b px-2"
            style={{ backgroundColor: colors.muted, borderColor: hairline }}
          >
            <span className="w-1" />
            <div className="flex items-center gap-1.5">
              <Bar color={colors.text} className="h-[2px] w-14 opacity-85" />
              <Bar color={colors.accent} className="h-[2px] w-4" />
            </div>
            <span className="h-[3px] w-[3px] rounded-full" style={{ backgroundColor: inkSoft }} />
          </div>
          <div className="flex-1 p-2 opacity-30">
            <div className="h-full w-full rounded-[2px] border border-dashed" style={{ borderColor: hairline }} />
          </div>
        </div>
      );
      break;

    case 'overlays-feedback:modal-toast':
      body = (
        <div
          className="relative flex h-full w-full items-center justify-center p-2"
          style={{ backgroundColor: colors.muted }}
        >
          <div
            className="flex w-[72%] flex-col gap-1.5 border p-2"
            style={{
              backgroundColor: colors.surface,
              borderColor: hairline,
              borderRadius: cRad,
            }}
          >
            <Bar color={colors.text} className="h-[3px] w-10" />
            <Bar color={inkSoft} className="h-[2px] w-full opacity-55" />
            <div className="flex justify-end gap-1 pt-0.5">
              <span
                className="h-[6px] w-4 border"
                style={{ borderColor: hairline, borderRadius: btnRad }}
              />
              <span
                className="h-[6px] w-5"
                style={{ backgroundColor: colors.accent, borderRadius: btnRad }}
              />
            </div>
          </div>
          {/* Floating bottom-right toast pill */}
          <div
            className="absolute bottom-1.5 right-1.5 flex items-center gap-1 border px-1.5 py-[2px]"
            style={{
              backgroundColor: colors.text,
              borderColor: hairline,
              borderRadius: btnRad >= 999 ? 999 : 3,
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.success }} />
            <Bar color={colors.bg} className="h-[2px] w-5 opacity-90" />
          </div>
        </div>
      );
      break;

    // 10. Navigation Tabs & Breadcrumbs
    case 'nav-patterns:underline-tabs':
      body = (
        <div
          className="flex h-full w-full flex-col justify-center gap-2 px-2.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="flex items-center gap-2.5"
            style={{ borderBottom: `1px solid ${hairline}` }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="pb-1.5"
                style={{
                  borderBottom: i === 0 ? `2px solid ${colors.text}` : '2px solid transparent',
                  marginBottom: '-1px',
                }}
              >
                <Bar
                  color={i === 0 ? colors.text : inkSoft}
                  className={`h-[2.5px] ${i === 1 ? 'w-6' : 'w-5'}`}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1 opacity-45">
            <Bar color={inkSoft} className="h-[2px] w-4/5" />
            <Bar color={inkSoft} className="h-[2px] w-3/5" />
          </div>
        </div>
      );
      break;

    case 'nav-patterns:segmented-pills':
      body = (
        <div
          className="flex h-full w-full items-center justify-center px-2.5"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="grid w-full grid-cols-3 gap-0.5 p-[2.5px] border"
            style={{
              backgroundColor: colors.muted,
              borderColor: hairline,
              borderRadius: btnRad,
            }}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="flex h-[16px] items-center justify-center"
                style={{
                  backgroundColor: i === 0 ? colors.surface : 'transparent',
                  borderRadius: btnRad >= 999 ? 999 : Math.max(btnRad - 1, 1),
                }}
              >
                <Bar
                  color={i === 0 ? colors.text : inkSoft}
                  className="h-[2.5px] w-5"
                />
              </span>
            ))}
          </div>
        </div>
      );
      break;

    case 'nav-patterns:breadcrumbs':
      body = (
        <div
          className="flex h-full w-full flex-col justify-center gap-2 px-3"
          style={{ backgroundColor: colors.bg }}
        >
          <div className="flex items-center gap-1.5">
            <Bar color={inkSoft} className="h-[2.5px] w-5 opacity-70" />
            <span className="h-2.5 w-[1px] rotate-[20deg] opacity-55" style={{ backgroundColor: inkSoft }} />
            <Bar color={inkSoft} className="h-[2.5px] w-6 opacity-70" />
            <span className="h-2.5 w-[1px] rotate-[20deg] opacity-55" style={{ backgroundColor: inkSoft }} />
            <Bar color={colors.text} className="h-[2.5px] w-7" />
          </div>
          <div className="flex flex-col gap-1 border-t pt-1.5" style={{ borderColor: hairline }}>
            <Bar color={colors.text} className="h-[4px] w-1/2 opacity-80" />
            <Bar color={inkSoft} className="h-[2px] w-3/4 opacity-45" />
          </div>
        </div>
      );
      break;

    default:
      body = (
        <div
          className="flex h-full w-full items-center justify-center p-2"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="h-full w-full border border-dashed"
            style={{ borderColor: hairline, borderRadius: cRad }}
          />
        </div>
      );
  }

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden border select-none ${
        compact ? 'h-[58px]' : 'aspect-[16/10]'
      } ${className}`}
      style={{
        borderColor: hairline,
        borderRadius: Math.max(Math.min(cRad, 6), 2),
        backgroundColor: colors.bg,
      }}
    >
      {body}
    </div>
  );
}
