import { AppHeader, type DemoUser } from './AppHeader';
import { SiteFooter } from './SiteFooter';

interface PrivacyPageProps {
  user: DemoUser | null;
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
}

export function PrivacyPage({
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
}: PrivacyPageProps) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f5f5f4] text-[#18181b]">
      <AppHeader
        activeView="privacy"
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

      <main className="mx-auto w-full max-w-[720px] flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="rounded-2xl border border-[#e7e7e4] bg-white p-7 sm:p-9">
          <h1 className="font-wordmark text-[34px] font-medium leading-tight tracking-[-0.025em] text-[#18181b]">
            Privacy &amp; data minimization
          </h1>
          <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#63636b]">
            formue is engineered to keep your design tokens, CSS imports, and custom rules on your device.
          </p>

          <div className="mt-7 space-y-6 border-t border-[#efefec] pt-6 text-[14px] leading-[1.65] text-[#63636b]">
            <section>
              <h2 className="text-[14.5px] font-medium text-[#18181b]">
                1. Workbench &amp; exports (zero account required)
              </h2>
              <p className="mt-1">
                All spec compilation (SKILL.md, DESIGN.md, formue-tokens.css, .zip) and globals.css parsing execute strictly in your browser. Local custom bans are stored only in your browser&apos;s localStorage and are stripped automatically from shared #t= links.
              </p>
            </section>

            <section>
              <h2 className="text-[14.5px] font-medium text-[#18181b]">
                2. Contributor accounts (Phase 4 / V2 GitHub App OAuth)
              </h2>
              <p className="mt-1">
                When live contributor authentication launches, formue requests empty-scope public GitHub profile identity only (github_id, handle, gh_created_at) and discards GitHub access tokens immediately. We collect zero email addresses, zero repo permissions, zero external avatar image URLs, and zero third-party analytics trackers.
              </p>
            </section>

            <section>
              <h2 className="text-[14.5px] font-medium text-[#18181b]">
                3. Account deletion
              </h2>
              <p className="mt-1">
                Contributors can delete their account at any time from their profile page, wiping active sessions and personal profile rows while detaching immutable CC0-1.0 community kits under Former contributor.
              </p>
            </section>
          </div>
        </div>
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
