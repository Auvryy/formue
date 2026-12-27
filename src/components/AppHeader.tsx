import { ArrowUpRight, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import type { AppView } from '../core/routeCodec';

export interface DemoUser {
  handle: string;
  initial: string;
}

interface AppHeaderProps {
  activeView: AppView;
  user: DemoUser | null;
  specBagCount?: number;
  onGoHome: () => void;
  onGoWorkbench: () => void;
  onGoKits: () => void;
  onGoSubmit: () => void;
  onGoAccount: () => void;
  onOpenAuth: () => void;
  onOpenCommandPalette?: () => void;
  onOpenSpecBag?: () => void;
  onOpenExport?: () => void;
  onOpenMobileControls?: () => void;
}

const NAV_ITEMS: ReadonlyArray<{ id: 'workbench' | 'kits' | 'submit'; label: string }> = [
  { id: 'workbench', label: 'Workbench' },
  { id: 'kits', label: 'Starter kits' },
  { id: 'submit', label: 'Submit' },
];

export function AppHeader({
  activeView,
  user,
  specBagCount = 0,
  onGoHome,
  onGoWorkbench,
  onGoKits,
  onGoSubmit,
  onGoAccount,
  onOpenAuth,
  onOpenCommandPalette,
  onOpenSpecBag,
  onOpenExport,
  onOpenMobileControls,
}: AppHeaderProps) {
  const handleNav = (id: 'workbench' | 'kits' | 'submit') => {
    if (id === 'workbench') onGoWorkbench();
    else if (id === 'kits') onGoKits();
    else onGoSubmit();
  };

  const visibleNavItems = activeView === 'workbench'
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.id !== 'workbench');

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#e7e7e4] bg-white">
      <div className="flex h-[52px] w-full items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-5">
        {/* Left: Brand + Primary Nav */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onGoHome}
            title="formue home"
            className="pressable inline-flex shrink-0 items-center gap-1.5 sm:gap-2 text-[#18181b] cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px] text-[#18181b]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7H7v4h8.5c.83 0 1.5.67 1.5 1.5S16.33 14 15.5 14H7v4.5c0 .83-.67 1.5-1.5 1.5S4 19.33 4 18.5v-13Z" />
            </svg>
            <span className="font-wordmark text-[17.5px] sm:text-[19px] font-semibold leading-none tracking-[-0.02em]">
              formue
            </span>
          </button>

          <span className="hidden md:inline h-4 w-px bg-[#e7e7e4]" aria-hidden="true" />

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {visibleNavItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNav(item.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[13px] font-medium cursor-pointer ${
                    active
                      ? 'bg-[#f2f2f0] text-[#18181b]'
                      : 'text-[#6e6e73] hover:bg-[#f7f7f5] hover:text-[#18181b]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Quick Command + Sign in / Account + Spec Bag + Export + Mobile Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open quick command palette"
              className="pressable hidden sm:inline-flex h-8 items-center gap-2 rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-2.5 text-[12px] text-[#6e6e73] hover:bg-[#f2f2f0] hover:text-[#18181b] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="font-code text-[10.5px]">Ctrl+K</kbd>
            </button>
          )}
          {user ? (
            <button
              type="button"
              onClick={onGoAccount}
              aria-current={activeView === 'account' ? 'page' : undefined}
              className={`pressable inline-flex h-8 items-center gap-1.5 sm:gap-2 rounded-lg border px-2 sm:px-2.5 text-[12px] sm:text-[12.5px] font-medium cursor-pointer ${
                activeView === 'account'
                  ? 'border-[#18181b] bg-[#f5f5f4] text-[#18181b]'
                  : 'border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4]'
              }`}
            >
              <span
                aria-hidden="true"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-[#18181b] text-[10px] font-semibold text-white"
              >
                {user.initial}
              </span>
              <span className="hidden sm:inline">@{user.handle}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="pressable inline-flex h-8 items-center rounded-lg border border-[#e5e5e2] bg-white px-2 sm:px-3 text-[12px] sm:text-[12.5px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer whitespace-nowrap"
            >
              Sign in
            </button>
          )}

          {activeView === 'workbench' && onOpenSpecBag && (
            <button
              type="button"
              onClick={onOpenSpecBag}
              data-testid="header-spec-bag-btn"
              aria-label={`Open Spec Bag (${specBagCount} selected)`}
              className="pressable inline-flex h-8 items-center gap-1 sm:gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-2 sm:px-2.5 text-[12px] sm:text-[12.5px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#6e6e73]" />
              <span className="hidden sm:inline">Spec</span>
              <span
                className={`font-code inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] sm:text-[10.5px] ${
                  specBagCount > 0
                    ? 'bg-[#18181b] text-white'
                    : 'bg-[#f2f2f0] text-[#6e6e73]'
                }`}
              >
                {specBagCount}
              </span>
            </button>
          )}

          {activeView === 'workbench' && onOpenExport ? (
            <button
              type="button"
              onClick={onOpenExport}
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#18181b] px-2.5 sm:px-3 text-[12px] sm:text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer whitespace-nowrap"
            >
              <span>Export</span>
              <kbd className="font-code hidden sm:inline text-[10.5px] font-normal text-white/75">
                Ctrl+E
              </kbd>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoWorkbench}
              className="pressable inline-flex h-8 items-center gap-1 rounded-lg bg-[#18181b] px-2.5 sm:px-3 text-[12px] sm:text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer whitespace-nowrap"
            >
              <span>Workbench</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            </button>
          )}

          {activeView === 'workbench' && onOpenMobileControls && (
            <button
              type="button"
              onClick={onOpenMobileControls}
              aria-label="Open controls"
              title="Open style controls"
              className="pressable inline-flex lg:hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e5e5e2] bg-white text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Compact Mobile Navigation Row (<md) so every route is 1-tap navigable on 375px */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-1 border-t border-[#efefec] bg-[#fafaf9] px-3 py-1.5"
      >
        {visibleNavItems.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => handleNav(item.id)}
              className={`flex-1 min-h-[34px] rounded-md py-1.5 text-center text-[12px] font-medium cursor-pointer ${
                active
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
