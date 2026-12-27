import { getCardPreset, getDensityPreset } from '../presets';
import type { TasteKitV1 } from '../core/schema';
import { KitMiniature } from './KitMiniature';

interface KitCardProps {
  kit: TasteKitV1;
  previewModeOverride?: 'light' | 'dark';
  matchReason?: string | null;
  isTopMatch?: boolean;
  dimmed?: boolean;
  onInspect?: (kit: TasteKitV1) => void;
  onGrab: (kit: TasteKitV1) => void;
  onCustomize: (kit: TasteKitV1) => void;
}

export function KitCard({
  kit,
  previewModeOverride,
  matchReason = null,
  isTopMatch = false,
  dimmed = false,
  onInspect,
  onGrab,
  onCustomize,
}: KitCardProps) {
  const nativeMode = kit.config.defaultPreviewMode;
  const displayedMode = previewModeOverride ?? nativeMode;
  const displayedModeLabel = displayedMode === 'dark' ? 'Dark' : 'Light';
  const nativeModeLabel = nativeMode === 'dark' ? 'Dark' : 'Light';
  const showNativeCue = Boolean(previewModeOverride && previewModeOverride !== nativeMode);
  const densityLabel = getDensityPreset(kit.config.density).name;
  const cardLabel = getCardPreset(kit.config.card).shortLabel;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition-opacity duration-150 ${
        isTopMatch ? 'border-[#18181b]' : 'border-[#e7e7e4]'
      } ${dimmed ? 'opacity-55 hover:opacity-100' : ''}`}
    >
      <KitMiniature kit={kit} modeOverride={previewModeOverride} />

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {isTopMatch && (
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] leading-none">
              <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#18181b]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#18181b]" aria-hidden="true" />
                Best match
              </span>
              {matchReason && (
                <span className="truncate text-[#63636b]">{matchReason}</span>
              )}
            </div>
          )}

          <h3 className="text-[15px] font-medium leading-snug tracking-[-0.01em] text-[#18181b]">
            {onInspect ? (
              <button
                type="button"
                onClick={() => onInspect(kit)}
                className="text-left hover:underline cursor-pointer"
              >
                {kit.name}
              </button>
            ) : (
              kit.name
            )}
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-[1.5] text-[#63636b]">
            {kit.summary}
          </p>
          <div className="font-code mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#6e6e73]">
            <span>
              {displayedModeLabel} · {densityLabel} · {cardLabel}
            </span>
            {showNativeCue && (
              <span className="text-[#18181b]">· Native: {nativeModeLabel}</span>
            )}
          </div>
          {!isTopMatch && matchReason && (
            <p className="mt-1.5 truncate text-[11.5px] text-[#63636b]">{matchReason}</p>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onGrab(kit)}
            className="pressable kit-grab-btn inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-[13px] font-medium cursor-pointer"
          >
            Grab
          </button>
          <button
            type="button"
            onClick={() => onCustomize(kit)}
            className="pressable inline-flex h-9 items-center justify-center rounded-lg px-2.5 text-[13px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
          >
            Customize
          </button>
        </div>
      </div>
    </article>
  );
}
