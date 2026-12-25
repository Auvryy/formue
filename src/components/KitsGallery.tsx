import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { TasteKitV1 } from '../core/schema';
import { STARTER_KITS } from '../registry/loadKits';
import { KitCard } from './KitCard';

interface KitsGalleryProps {
  onGoHome: () => void;
  onOpenWorkbench: () => void;
  onGrabKit: (kit: TasteKitV1) => void;
  onCustomizeKit: (kit: TasteKitV1) => void;
}

export function KitsGallery({
  onGoHome,
  onOpenWorkbench,
  onGrabKit,
  onCustomizeKit,
}: KitsGalleryProps) {
  return (
    <div className="min-h-[100dvh] bg-[#f5f5f4] text-[#18181b]">
      <header className="sticky top-0 z-30 border-b border-[#e7e7e4] bg-[#f5f5f4]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onGoHome}
              className="pressable inline-flex items-center gap-2 text-[#18181b] cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-[#18181b]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7H7v4h8.5c.83 0 1.5.67 1.5 1.5S16.33 14 15.5 14H7v4.5c0 .83-.67 1.5-1.5 1.5S4 19.33 4 18.5v-13Z" />
              </svg>
              <span className="font-wordmark text-[20px] font-semibold leading-none tracking-[-0.02em]">
                formue
              </span>
            </button>
            <span className="hidden sm:inline h-3.5 w-px bg-[#dfdfd9]" aria-hidden="true" />
            <button
              type="button"
              onClick={onGoHome}
              className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenWorkbench}
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
          >
            <span>Open workbench</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1120px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-[#e7e7e4]">
          <div className="max-w-xl">
            <h1 className="font-wordmark text-[36px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[46px]">
              Starter kits
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#63636b]">
              Six calibrated application archetypes verified for dual-mode WCAG 2.1 AA contrast. Grab any spec immediately or open it in the workbench.
            </p>
          </div>

          <a
            href="https://github.com/Auvryy/formue"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#6e6e73] hover:text-[#18181b]"
          >
            <span>Submit a kit via PR</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <section
          aria-label="Starter kits"
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {STARTER_KITS.map((kit) => (
            <KitCard
              key={kit.slug}
              kit={kit}
              onGrab={onGrabKit}
              onCustomize={onCustomizeKit}
            />
          ))}
        </section>
      </main>
    </div>
  );
}
