import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { TasteKitV1 } from '../../core/schema';
import { LANDING_FLAGSHIP_KITS, STARTER_KITS } from '../../registry/loadKits';
import type { DemoUser } from '../AppHeader';
import { KitCard } from '../KitCard';
import { AntiTasteWipe } from './AntiTasteWipe';
import { AsciiSpecCompile } from './AsciiSpecCompile';
import { FlutedGlassCanvas } from './FlutedGlassCanvas';
import { LiquidDropOverlay } from './LiquidDropOverlay';
import { WorkbenchShowcase } from './WorkbenchShowcase';

interface LandingPageProps {
  user: DemoUser | null;
  onOpenWorkbench: () => void;
  onOpenKits: () => void;
  onOpenSubmit: () => void;
  onOpenAccount: () => void;
  onOpenPrivacy: () => void;
  onOpenAuth: () => void;
  onGrabKit: (kit: TasteKitV1) => void;
  onCustomizeKit: (kit: TasteKitV1) => void;
}

export function LandingPage({
  user,
  onOpenWorkbench,
  onOpenKits,
  onOpenSubmit,
  onOpenAccount,
  onOpenPrivacy,
  onOpenAuth,
  onGrabKit,
  onCustomizeKit,
}: LandingPageProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="relative min-h-[100dvh] bg-[#f5f5f4] text-[#18181b] overflow-x-clip">
      {/* Invisible Liquid-Metal Drop Layer: activates when clicking blank white areas */}
      <LiquidDropOverlay />
      {/* Minimal Sticky Top Navigation floating cleanly over the Fluted Glass Hero */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'border-b border-[#e5e5e1] bg-[#f5f5f4]/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-2 px-3.5 sm:px-8">
          <a
            href="#top"
            className="inline-flex shrink-0 items-center gap-2 text-[#18181b] no-underline"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px] sm:h-5 sm:w-5 text-[#18181b]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7H7v4h8.5c.83 0 1.5.67 1.5 1.5S16.33 14 15.5 14H7v4.5c0 .83-.67 1.5-1.5 1.5S4 19.33 4 18.5v-13Z" />
            </svg>
            <span className="font-wordmark text-[19px] sm:text-[21px] font-semibold leading-none tracking-[-0.02em]">
              formue
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#63636b]">
            <button
              type="button"
              onClick={onOpenKits}
              className="hover:text-[#18181b] cursor-pointer"
            >
              Starter kits
            </button>
            <button
              type="button"
              onClick={onOpenSubmit}
              className="hover:text-[#18181b] cursor-pointer"
            >
              Submit
            </button>
            <a href="#showcase" className="hover:text-[#18181b]">
              Sandbox
            </a>
            <a href="#specs" className="hover:text-[#18181b]">
              Output
            </a>
            <a
              href="https://github.com/Auvryy/formue"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#18181b]"
            >
              GitHub
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {user ? (
              <button
                type="button"
                onClick={onOpenAccount}
                className="pressable inline-flex h-9 items-center gap-2 rounded-full border border-[#18181b]/15 bg-white/80 px-2.5 sm:px-3 text-[12.5px] sm:text-[13px] font-medium text-[#18181b] backdrop-blur-md hover:bg-white cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#18181b] text-[10px] font-semibold text-white">
                  {user.initial}
                </span>
                <span className="hidden sm:inline">@{user.handle}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="pressable inline-flex h-9 items-center rounded-full border border-[#18181b]/15 bg-white/80 px-3 sm:px-3.5 text-[12.5px] sm:text-[13px] font-medium text-[#18181b] backdrop-blur-md hover:bg-white cursor-pointer whitespace-nowrap"
              >
                Sign in
              </button>
            )}

            <button
              type="button"
              onClick={onOpenWorkbench}
              className="pressable inline-flex h-9 items-center gap-1 sm:gap-1.5 rounded-full bg-[#18181b] px-3 sm:px-4 text-[12.5px] sm:text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">Workbench</span>
              <span className="hidden sm:inline">Open workbench</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Viewport Light-Mode Hero with Living Fluted Glass Flowing Behind the Typography */}
      <section
        id="top"
        className="relative flex min-h-[100dvh] flex-col justify-center overflow-hidden pt-20 pb-16"
      >
        {/* Full-Bleed Architectural Fluted Glass Background */}
        <div className="pointer-events-none absolute inset-0">
          <FlutedGlassCanvas ribCount={14} />
        </div>

        {/* Soft readability veil behind typography (keeps liquid glass crisp around & through text) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 58% at 50% 48%, rgba(245,245,244,0.52) 0%, rgba(245,245,244,0.12) 68%, rgba(245,245,244,0) 100%)',
          }}
        />

        {/* Hero Typography & Actions */}
        <div className="relative z-10 mx-auto w-full max-w-[1120px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="hero-rise font-wordmark text-[38px] font-medium leading-[1.03] tracking-[-0.035em] text-[#18181b] sm:text-[72px] lg:text-[84px]">
                Design taste,
                <br />
                <span className="text-[#5a5a62]">compiled for agents.</span>
              </h1>

              <div className="hero-rise hero-rise-delay-2 mt-8 sm:mt-10 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={onOpenWorkbench}
                  className="pressable inline-flex h-11 items-center gap-2 rounded-full bg-[#18181b] px-5 sm:px-6 text-[13.5px] sm:text-[14px] font-medium text-white shadow-[0_6px_20px_-8px_rgba(24,24,27,0.4)] hover:bg-[#27272a] cursor-pointer"
                >
                  <span>Open workbench</span>
                  <ArrowUpRight className="h-4 w-4 opacity-80" />
                </button>
                <a
                  href="#showcase"
                  className="pressable inline-flex h-11 items-center rounded-full border border-[#18181b]/15 bg-white/75 px-4 sm:px-5 text-[13.5px] sm:text-[14px] font-medium text-[#18181b] backdrop-blur-md hover:bg-white"
                >
                  See how it works
                </a>
              </div>
            </div>

            <div className="hero-rise hero-rise-delay-1 lg:col-span-4 lg:pb-2">
              <p className="max-w-xs text-[14.5px] sm:text-[15px] leading-[1.65] text-[#45454b]">
                Mix real application components, strict 4px/8px density, and explicit Anti-Taste bans inside a quiet live sandbox—then export a lean SKILL.md.
              </p>
              <div className="font-code mt-4 sm:mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:gap-x-4 text-[11.5px] text-[#63636b]">
                <span>Zero login</span>
                <span className="h-3 w-px bg-[#18181b]/15" />
                <span>≤ 100 lines</span>
                <span className="h-3 w-px bg-[#18181b]/15" />
                <span>Tailwind v4</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Flat Workbench Overview Showcase */}
      <div className="relative z-10">
        <WorkbenchShowcase onOpenWorkbench={onOpenWorkbench} />

        {/* Section 2.5: 3-Kit Flagship Starter Strip (Post-Showcase) */}
        <section
          id="starter-kits"
          className="mx-auto w-full max-w-[1120px] border-t border-[#e5e5e1] px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-wordmark text-[30px] font-medium leading-[1.1] tracking-[-0.025em] text-[#18181b] sm:text-[38px]">
                Start from a calibrated kit.
              </h2>
              <p className="mt-2 max-w-lg text-[14.5px] leading-[1.6] text-[#63636b]">
                Grab a WCAG-verified starter spec in one click, or open any kit in the workbench to dial your own rules.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenKits}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#18181b] hover:text-[#63636b] cursor-pointer"
            >
              <span>Browse all {STARTER_KITS.length} kits</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LANDING_FLAGSHIP_KITS.map((kit) => (
              <KitCard
                key={kit.slug}
                kit={kit}
                onGrab={onGrabKit}
                onCustomize={onCustomizeKit}
              />
            ))}
          </div>
        </section>

        {/* Section 3: Light-Mode Clip-Path Anti-Taste Wipe */}
        <AntiTasteWipe />

        {/* Section 4: Live ASCII Scramble -> Lean SKILL.md Spec Compilation */}
        <AsciiSpecCompile onOpenWorkbench={onOpenWorkbench} />

        {/* Minimal Light Finale */}
        <footer className="mx-auto w-full max-w-[1120px] border-t border-[#e5e5e1] px-5 py-24 sm:px-8 sm:py-28">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          <div className="max-w-lg">
            <h2 className="font-wordmark text-[34px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[46px]">
              Calibrate once.{' '}
              <span className="text-[#6e6e73]">Ship consistent software.</span>
            </h2>
            <p className="mt-3 text-[14.5px] text-[#6e6e73]">
              Client-side, zero login. Share your Taste DNA via URL or drop the compiled files straight into your repo.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenWorkbench}
            className="pressable inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#18181b] px-6 text-[14px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
          >
            <span>Launch formue</span>
            <ArrowUpRight className="h-4 w-4 opacity-80" />
          </button>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#eaeae6] pt-6 text-[12.5px] text-[#6e6e73]">
          <div className="flex items-center gap-3">
            <span className="font-wordmark text-[16px] font-medium text-[#18181b]">formue</span>
            <span className="text-[#c8c8c2]" aria-hidden="true">·</span>
            <span>Client-side studio · Kits CC0-1.0</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenWorkbench}
              className="hover:text-[#18181b] cursor-pointer"
            >
              Workbench
            </button>
            <button
              type="button"
              onClick={onOpenKits}
              className="hover:text-[#18181b] cursor-pointer"
            >
              Starter kits
            </button>
            <button
              type="button"
              onClick={onOpenSubmit}
              className="hover:text-[#18181b] cursor-pointer"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="hover:text-[#18181b] cursor-pointer"
            >
              Privacy
            </button>
            <a
              href="https://github.com/Auvryy/formue"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#18181b]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
