import { useEffect, useRef, useState } from 'react';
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
  const prevBagCountRef = useRef(specBagCount);
  const [bagBumpKey, setBagBumpKey] = useState(0);
  const [bagAnimating, setBagAnimating] = useState(false);

  useEffect(() => {
    if (specBagCount > prevBagCountRef.current) {
      setBagBumpKey((k) => k + 1);
      setBagAnimating(true);
      const timer = window.setTimeout(() => setBagAnimating(false), 650);
      prevBagCountRef.current = specBagCount;
      return () => window.clearTimeout(timer);
    }
    prevBagCountRef.current = specBagCount;
  }, [specBagCount]);

  const handleNav = (id: 'workbench' | 'kits' | 'submit') => {
    if (id === 'workbench') onGoWorkbench();
    else if (id === 'kits') onGoKits();
    else onGoSubmit();
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#e7e7e4] bg-white">
      <div className="flex h-[52px] w-full items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-4 md:grid md:grid-cols-[1fr_minmax(180px,440px)_1fr] md:items-center md:gap-3 lg:px-5">
        <div className="flex shrink-0 items-center gap-2 md:justify-self-start lg:gap-3">
          <button
            type="button"
            onClick={onGoHome}
            title="formue home"
            className="pressable inline-flex shrink-0 items-center gap-1.5 sm:gap-2 text-[#18181b] cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[16px] w-[16px] sm:h-[18px] sm:w-[18px] text-[#18181b]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7H7v4h8.5c.83 0 1.5.67 1.5 1.5S16.33 14 15.5 14H7v4.5c0 .83-.67 1.5-1.5 1.5S4 19.33 4 18.5v-13Z" />
            </svg>
            <span className="font-wordmark text-[16.5px] sm:text-[19px] font-semibold leading-none tracking-[-0.02em]">
              formue
            </span>
          </button>

          <span className="hidden md:inline h-4 w-px bg-[#e7e7e4]" aria-hidden="true" />

          <nav aria-label="Primary" className="hidden md:flex items-center gap-0.5 lg:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNav(item.id)}
                  className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-[12.5px] lg:px-2.5 lg:text-[13px] font-medium cursor-pointer ${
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

        <div className="hidden sm:flex min-w-0 flex-1 items-center justify-center md:w-full">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Quick search (Ctrl+K)"
              aria-label="Open quick command palette"
              className="group pressable relative hidden sm:flex h-8 w-full max-w-[440px] items-center gap-2 rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-2.5 text-left text-[12.5px] text-[#6e6e73] hover:bg-[#f2f2f0] hover:text-[#18181b] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Search kits, blocks, actions…</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-full z-40 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#18181b] px-2 py-1 font-code text-[10.5px] font-medium text-white opacity-0 shadow-[0_6px_16px_-6px_rgba(24,24,27,0.35)] transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                Ctrl+K
              </span>
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 md:justify-self-end lg:gap-2">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Quick search (Ctrl+K)"
              aria-label="Open quick command palette"
              className="pressable inline-flex sm:hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e5e5e2] bg-[#fafaf9] text-[#6e6e73] hover:bg-[#f2f2f0] hover:text-[#18181b] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={onGoAccount}
              aria-current={activeView === 'account' ? 'page' : undefined}
              className={`pressable inline-flex h-8 items-center gap-1.5 sm:gap-2 rounded-lg border px-1.5 sm:px-2.5 text-[12px] sm:text-[12.5px] font-medium cursor-pointer ${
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

          {onOpenSpecBag && (
            <button
              type="button"
              onClick={onOpenSpecBag}
              data-testid="header-spec-bag-btn"
              aria-label={`Open Spec Bag (${specBagCount} selected)`}
              className={`pressable relative inline-flex h-8 items-center gap-1 sm:gap-1.5 rounded-lg border border-[#e5e5e2] bg-white px-1.5 sm:px-2.5 text-[12px] sm:text-[12.5px] font-medium text-[#18181b] hover:bg-[#f5f5f4] cursor-pointer ${
                bagAnimating ? 'bag-pop' : ''
              }`}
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
              {bagAnimating && (
                <span
                  key={bagBumpKey}
                  aria-hidden="true"
                  className="bag-float-up pointer-events-none absolute -top-2 right-1 rounded-full bg-[#18181b] px-1.5 py-0.5 font-code text-[10px] font-semibold leading-none text-white"
                >
                  +1
                </span>
              )}
            </button>
          )}

          {onOpenExport ? (
            <button
              type="button"
              onClick={onOpenExport}
              title="Export SKILL.md (Ctrl+E)"
              className="group pressable relative inline-flex h-8 items-center rounded-lg bg-[#18181b] px-2.5 sm:px-3 text-[12px] sm:text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer whitespace-nowrap"
            >
              <span>Export</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-full z-40 mt-1.5 whitespace-nowrap rounded-md bg-[#18181b] px-2 py-1 font-code text-[10.5px] font-medium text-white opacity-0 shadow-[0_6px_16px_-6px_rgba(24,24,27,0.35)] transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                Ctrl+E
              </span>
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

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-1 border-t border-[#efefec] bg-[#fafaf9] px-3 py-1.5"
      >
        {NAV_ITEMS.map((item) => {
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
