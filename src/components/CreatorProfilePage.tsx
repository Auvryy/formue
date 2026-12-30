import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { TasteKitV1 } from '../core/schema';
import { STARTER_KITS } from '../registry/loadKits';
import {
  fetchCreatorProfile,
  IS_V2_API_ENABLED,
  type CommunityKitItem,
  type LiveUser,
} from '../utils/api';
import { AppHeader } from './AppHeader';
import { FormueMark } from './FormueMark';
import { KitCard } from './KitCard';
import { SiteFooter } from './SiteFooter';

interface CreatorProfilePageProps {
  handle: string;
  user: LiveUser | null;
  specBagCount?: number;
  onGoHome: () => void;
  onGoWorkbench: () => void;
  onGoKits: () => void;
  onGoSubmit: () => void;
  onGoAccount: () => void;
  onGoPrivacy: () => void;
  onOpenAuth: () => void;
  onOpenCommandPalette?: () => void;
  onOpenSpecBag?: () => void;
  onOpenExport?: () => void;
  onInspectKit: (kit: TasteKitV1) => void;
  onGrabKit: (kit: TasteKitV1) => void;
  onCustomizeKit: (kit: TasteKitV1) => void;
}

export function CreatorProfilePage({
  handle,
  user,
  specBagCount,
  onGoHome,
  onGoWorkbench,
  onGoKits,
  onGoSubmit,
  onGoAccount,
  onGoPrivacy,
  onOpenAuth,
  onOpenCommandPalette,
  onOpenSpecBag,
  onOpenExport,
  onInspectKit,
  onGrabKit,
  onCustomizeKit,
}: CreatorProfilePageProps) {
  const staticKits = useMemo(
    () => STARTER_KITS.filter((k) => k.author.toLowerCase() === handle.toLowerCase()),
    [handle]
  );

  const [liveItems, setLiveItems] = useState<CommunityKitItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!IS_V2_API_ENABLED) {
      setLiveItems([]);
      return;
    }
    let active = true;
    setLoading(true);
    fetchCreatorProfile(handle).then((profile) => {
      if (!active) return;
      setLiveItems(profile?.items ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [handle]);

  const kits = useMemo(() => {
    const map = new Map<string, TasteKitV1>();
    for (const k of staticKits) map.set(k.slug, k);
    for (const item of liveItems) map.set(item.kit.slug, item.kit);
    return Array.from(map.values());
  }, [staticKits, liveItems]);

  const initial = handle.charAt(0).toUpperCase() || 'F';

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b]">
      <AppHeader
        activeView="creator"
        user={user}
        specBagCount={specBagCount}
        onGoHome={onGoHome}
        onGoWorkbench={onGoWorkbench}
        onGoKits={onGoKits}
        onGoSubmit={onGoSubmit}
        onGoAccount={onGoAccount}
        onOpenAuth={onOpenAuth}
        onOpenCommandPalette={onOpenCommandPalette}
        onOpenSpecBag={onOpenSpecBag}
        onOpenExport={onOpenExport}
      />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <button
          type="button"
          onClick={onGoKits}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to starter kits</span>
        </button>

        <section className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e7e4] pb-7">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#18181b] text-[18px] font-medium text-white"
            >
              {handle.toLowerCase() === 'formue' ? <FormueMark className="h-6 w-6" /> : initial}
            </span>
            <div>
              <h1 className="font-wordmark text-[30px] font-medium leading-tight tracking-[-0.02em] text-[#18181b]">
                @{handle}
              </h1>
              <p className="text-[13.5px] text-[#63636b]">
                {handle.toLowerCase() === 'formue'
                  ? 'Official calibrated flagship kits'
                  : 'formue registry contributor'}{' '}
                · {kits.length} published {kits.length === 1 ? 'kit' : 'kits'}
              </p>
            </div>
          </div>
        </section>

        {loading && kits.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#e7e7e4] bg-white p-10 text-center text-[14px] text-[#63636b]">
            Loading contributor kits…
          </div>
        ) : kits.length > 0 ? (
          <section
            aria-label={`Starter kits by ${handle}`}
            className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {kits.map((kit) => (
              <KitCard
                key={kit.slug}
                kit={kit}
                onInspect={onInspectKit}
                onGrab={onGrabKit}
                onCustomize={onCustomizeKit}
              />
            ))}
          </section>
        ) : (
          <div className="mt-8 rounded-2xl border border-[#e7e7e4] bg-white p-10 text-center">
            <p className="text-[14px] text-[#63636b]">
              No published starter kits found for @{handle}.
            </p>
            <button
              type="button"
              onClick={onGoKits}
              className="pressable mt-4 inline-flex h-9 items-center rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white cursor-pointer"
            >
              Browse all kits
            </button>
          </div>
        )}
      </main>

      <SiteFooter
        onGoHome={onGoHome}
        onGoWorkbench={onGoWorkbench}
        onGoKits={onGoKits}
        onGoSubmit={onGoSubmit}
        onGoPrivacy={onGoPrivacy}
      />
    </div>
  );
}
