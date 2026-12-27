import { useEffect, useState } from 'react';
import { ArrowRight, LogOut, Shield, Trash2 } from 'lucide-react';
import {
  fetchMyKits,
  IS_V2_API_ENABLED,
  unpublishCommunityKit,
  type CommunityKitItem,
  type LiveUser,
} from '../utils/api';
import { AppHeader } from './AppHeader';
import { SiteFooter } from './SiteFooter';

interface AccountPageProps {
  user: LiveUser | null;
  specBagCount?: number;
  onSignOut: () => void | Promise<void>;
  onDeleteAccount: () => Promise<{ ok: boolean; error?: string }>;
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
}

export function AccountPage({
  user,
  specBagCount,
  onSignOut,
  onDeleteAccount,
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
}: AccountPageProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [myKits, setMyKits] = useState<CommunityKitItem[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!IS_V2_API_ENABLED || !user?.isLiveSession) {
      setMyKits([]);
      return;
    }
    let active = true;
    fetchMyKits().then((items) => {
      if (active) setMyKits(items);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const handleUnpublish = async (slug: string) => {
    const res = await unpublishCommunityKit(slug);
    if (res.ok) {
      setMyKits((prev) =>
        prev.map((item) => (item.kit.slug === slug ? { ...item, status: 'unpublished' } : item))
      );
      setStatusMessage(`Unpublished ${slug}.`);
    } else {
      setStatusMessage(res.error || 'Could not unpublish kit.');
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b]">
      <AppHeader
        activeView="account"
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

      <main className="mx-auto w-full max-w-[840px] flex-1 px-5 py-12 sm:px-8 sm:py-16">
        {!user ? (
          <div className="rounded-2xl border border-[#e7e7e4] bg-white p-8 text-center">
            <h1 className="font-wordmark text-[30px] font-medium tracking-[-0.02em] text-[#18181b]">
              Contributor profile
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-[1.6] text-[#63636b]">
              Sign in with GitHub to manage published kits, track add-on PR reviews, and control your contributor profile.
            </p>
            <div className="mt-6 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onOpenAuth}
                className="pressable inline-flex h-9 items-center rounded-lg bg-[#18181b] px-4 text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
              >
                Sign in with GitHub
              </button>
              <button
                type="button"
                onClick={onGoKits}
                className="pressable inline-flex h-9 items-center rounded-lg border border-[#e5e5e2] bg-white px-4 text-[13px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
              >
                Browse starter kits
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e7e7e4] bg-white p-6">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-[#18181b] text-[18px] font-medium text-white"
                >
                  {user.initial}
                </span>
                <div>
                  <h1 className="font-wordmark text-[26px] font-medium leading-tight tracking-[-0.02em] text-[#18181b]">
                    @{user.handle}
                  </h1>
                  <p className="text-[13px] text-[#6e6e73]">
                    {user.isLiveSession
                      ? 'GitHub contributor · live session'
                      : 'GitHub contributor · UI preview session'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-3 text-[12.5px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[#6e6e73]" />
                <span>Sign out</span>
              </button>
            </section>

            <section className="rounded-2xl border border-[#e7e7e4] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-medium text-[#18181b]">Published kits</h2>
                <button
                  type="button"
                  onClick={onGoSubmit}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#18181b] hover:text-[#63636b] cursor-pointer"
                >
                  <span>Submit a kit</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {myKits.length > 0 ? (
                <ul className="mt-3 divide-y divide-[#efefec]">
                  {myKits.map((item) => (
                    <li
                      key={item.kit.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13px]"
                    >
                      <div>
                        <span className="font-medium text-[#18181b]">{item.kit.name}</span>
                        <span className="font-code ml-2 text-[11px] text-[#6e6e73]">
                          v{item.version} · {item.status}
                        </span>
                      </div>
                      {item.status === 'published' && item.tier === 'community' && (
                        <button
                          type="button"
                          onClick={() => handleUnpublish(item.kit.slug)}
                          className="pressable rounded-lg border border-[#e5e5e2] px-2.5 py-1 text-[12px] font-medium text-[#63636b] hover:text-[#18181b] cursor-pointer"
                        >
                          Unpublish
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[13.5px] leading-[1.6] text-[#63636b]">
                  No published community kits yet. Dial a design in the workbench and open the Submit tab to generate a verified{' '}
                  <code className="font-code text-[12px] text-[#18181b]">formue/v1</code> kit.
                </p>
              )}
              {statusMessage && (
                <p role="status" className="mt-2 text-[12px] text-[#63636b]">
                  {statusMessage}
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#e7e7e4] bg-white p-6">
              <h2 className="text-[15px] font-medium text-[#18181b]">Privacy &amp; account</h2>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#63636b]">
                formue stores zero emails and zero third-party avatars. Deleting an account removes your handle and sessions while keeping published{' '}
                <code className="font-code text-[12px] text-[#18181b]">CC0-1.0</code> kits attributed to Former contributor.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onGoPrivacy}
                  className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-3 text-[12.5px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
                >
                  <Shield className="h-3.5 w-3.5 text-[#6e6e73]" />
                  <span>Privacy disclosure</span>
                </button>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-3 text-[12.5px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete account</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setConfirmDelete(false);
                        const res = await onDeleteAccount();
                        if (!res.ok) {
                          setStatusMessage(res.error || 'Could not delete account.');
                        }
                      }}
                      className="pressable inline-flex h-8 items-center rounded-lg bg-[#18181b] px-3 text-[12.5px] font-medium text-white cursor-pointer"
                    >
                      {user.isLiveSession ? 'Confirm delete' : 'Confirm delete (preview)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-[12.5px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </section>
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
