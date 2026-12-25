import { getCardPreset, getDensityPreset } from '../presets';
import type { TasteKitV1 } from '../core/schema';
import { KitMiniature } from './KitMiniature';

interface KitCardProps {
  kit: TasteKitV1;
  onInspect?: (kit: TasteKitV1) => void;
  onGrab: (kit: TasteKitV1) => void;
  onCustomize: (kit: TasteKitV1) => void;
}

export function KitCard({ kit, onInspect, onGrab, onCustomize }: KitCardProps) {
  const modeLabel = kit.config.defaultPreviewMode === 'dark' ? 'Dark' : 'Light';
  const densityLabel = getDensityPreset(kit.config.density).name;
  const cardLabel = getCardPreset(kit.config.card).shortLabel;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#e7e7e4] bg-white">
      <KitMiniature kit={kit} />

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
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
          <div className="font-code mt-2.5 text-[11px] text-[#6e6e73]">
            {modeLabel} · {densityLabel} · {cardLabel}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onGrab(kit)}
            className="pressable kit-grab-btn inline-flex h-9 sm:h-8 items-center justify-center rounded-lg px-3.5 text-[13px] font-medium cursor-pointer"
          >
            Grab
          </button>
          <button
            type="button"
            onClick={() => onCustomize(kit)}
            className="pressable inline-flex h-9 sm:h-8 items-center justify-center rounded-lg px-2.5 text-[13px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
          >
            Customize
          </button>
        </div>
      </div>
    </article>
  );
}
