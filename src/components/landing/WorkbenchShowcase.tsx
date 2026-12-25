import { useState } from 'react';
import { ArrowUpRight, Check, Columns2, Moon, PanelTop, Search, Square, Sun } from 'lucide-react';

interface WorkbenchShowcaseProps {
  onOpenWorkbench: () => void;
}

export function WorkbenchShowcase({ onOpenWorkbench }: WorkbenchShowcaseProps) {
  const [navStyle, setNavStyle] = useState<'rail' | 'topbar'>('rail');
  const [cardStyle, setCardStyle] = useState<'border' | 'elevated'>('border');
  const [previewDark, setPreviewDark] = useState(false);

  const surfaceBg = previewDark ? '#141418' : '#ffffff';
  const canvasBg = previewDark ? '#0e0e11' : '#fbfbfa';
  const mutedBg = previewDark ? '#1c1c22' : '#f2f2f0';
  const borderCol = previewDark ? '#272730' : '#e6e6e2';
  const inkCol = previewDark ? '#f4f4f5' : '#18181b';
  const mutedInk = previewDark ? '#90909a' : '#6e6e73';
  const accentBg = previewDark ? '#f4f4f5' : '#18181b';
  const accentFg = previewDark ? '#0e0e11' : '#ffffff';

  const cardShadow =
    cardStyle === 'elevated'
      ? previewDark
        ? '0 10px 28px -12px rgba(0,0,0,0.55)'
        : '0 10px 28px -14px rgba(24,24,27,0.12)'
      : 'none';

  return (
    <section
      id="showcase"
      className="mx-auto w-full max-w-[1120px] px-5 pt-16 pb-20 sm:px-8 sm:pt-20 sm:pb-28"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-wordmark text-[32px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[42px]">
            A live sandbox for real software.
          </h2>
          <p className="mt-2.5 max-w-xl text-[15px] leading-[1.6] text-[#6e6e73]">
            Try switching layout, card surface, or theme below—every choice compiles directly into your agent spec.
          </p>
        </div>

        {/* Quiet Interactive Live Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[10px] bg-[#eaeae6] p-1 text-[12px] font-medium">
            <button
              type="button"
              onClick={() => setNavStyle('rail')}
              className={`pressable inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 cursor-pointer ${
                navStyle === 'rail'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              Rail
            </button>
            <button
              type="button"
              onClick={() => setNavStyle('topbar')}
              className={`pressable inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 cursor-pointer ${
                navStyle === 'topbar'
                  ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6e6e73] hover:text-[#18181b]'
              }`}
            >
              <PanelTop className="h-3.5 w-3.5" />
              Topbar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPreviewDark((v) => !v)}
            className="pressable inline-flex h-[34px] items-center gap-1.5 rounded-[10px] border border-[#e3e3de] bg-white px-3 text-[12px] font-medium text-[#18181b] hover:bg-[#fafaf9] cursor-pointer"
          >
            {previewDark ? (
              <>
                <Moon className="h-3.5 w-3.5 text-[#6e6e73]" />
                Dark
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-[#6e6e73]" />
                Light
              </>
            )}
          </button>
        </div>
      </div>

      {/* Flat, Crisp, Un-Tilted Workbench Product Preview Frame */}
      <div className="rounded-3xl border border-[#e3e3de] bg-[#efefec]/70 p-3 sm:p-5 shadow-[0_24px_64px_-34px_rgba(24,24,27,0.18)]">
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[248px_minmax(0,1fr)]">
          {/* Left Miniature formue Control Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#e6e6e2] bg-white p-4">
            <div>
              <div className="mb-4 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-[#18181b] text-[10px] font-semibold text-white">
                    F
                  </span>
                  <span className="font-wordmark text-[18px] font-semibold leading-none tracking-[-0.02em] text-[#18181b]">
                    formue
                  </span>
                </div>
                <span className="font-code text-[10.5px] text-[#8a8a90]">live</span>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 px-1 text-[11.5px] font-medium text-[#8a8a90]">
                    Navigation
                  </div>
                  <div className="space-y-0.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setNavStyle('rail')}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 cursor-pointer ${
                        navStyle === 'rail'
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#6e6e73] hover:bg-[#f7f7f5]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Columns2 className="h-3.5 w-3.5" />
                        Floating Rail
                      </span>
                      {navStyle === 'rail' && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNavStyle('topbar')}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 cursor-pointer ${
                        navStyle === 'topbar'
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#6e6e73] hover:bg-[#f7f7f5]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <PanelTop className="h-3.5 w-3.5" />
                        Topbar Only
                      </span>
                      {navStyle === 'topbar' && <Check className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                <hr className="border-[#efefec]" />

                <div>
                  <div className="mb-1.5 px-1 text-[11.5px] font-medium text-[#8a8a90]">
                    Card surface
                  </div>
                  <div className="space-y-0.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setCardStyle('border')}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 cursor-pointer ${
                        cardStyle === 'border'
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#6e6e73] hover:bg-[#f7f7f5]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Square className="h-3.5 w-3.5" />
                        1px Border
                      </span>
                      {cardStyle === 'border' && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardStyle('elevated')}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 cursor-pointer ${
                        cardStyle === 'elevated'
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#6e6e73] hover:bg-[#f7f7f5]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Square className="h-3.5 w-3.5" />
                        Soft Elevated
                      </span>
                      {cardStyle === 'elevated' && <Check className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenWorkbench}
              className="pressable mt-6 flex h-9 w-full items-center justify-between rounded-xl bg-[#18181b] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
            >
              <span>Customize all presets</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            </button>
          </div>

          {/* Right Live App Overview Canvas */}
          <div
            className="flex min-h-[420px] flex-col overflow-hidden rounded-2xl transition-colors duration-200"
            style={{
              backgroundColor: canvasBg,
              color: inkCol,
              border: `1px solid ${borderCol}`,
            }}
          >
            {navStyle === 'topbar' && (
              <div
                className="flex h-12 items-center justify-between px-5"
                style={{
                  backgroundColor: surfaceBg,
                  borderBottom: `1px solid ${borderCol}`,
                }}
              >
                <div className="flex items-center gap-5 text-[12.5px]">
                  <span className="font-semibold">Atelier</span>
                  <span
                    className="rounded-md px-2 py-1 font-medium"
                    style={{ backgroundColor: mutedBg }}
                  >
                    Overview
                  </span>
                  <span style={{ color: mutedInk }}>Pipeline</span>
                  <span style={{ color: mutedInk }}>Settings</span>
                </div>
                <span className="text-[11.5px]" style={{ color: mutedInk }}>
                  Rose Li
                </span>
              </div>
            )}

            <div className="flex flex-1 min-h-0">
              {navStyle === 'rail' && (
                <div
                  className="hidden sm:flex w-[196px] shrink-0 flex-col justify-between m-3 rounded-xl p-3.5"
                  style={{
                    backgroundColor: surfaceBg,
                    border: `1px solid ${borderCol}`,
                  }}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-[5px] text-[10px] font-semibold"
                          style={{ backgroundColor: accentBg, color: accentFg }}
                        >
                          A
                        </span>
                        <span className="text-[13.5px] font-semibold">Atelier</span>
                      </div>
                      <Search className="h-3.5 w-3.5" style={{ color: mutedInk }} />
                    </div>

                    <div className="space-y-1 text-[12.5px]">
                      <div
                        className="flex items-center justify-between rounded-lg px-2.5 py-1.5 font-medium"
                        style={{ backgroundColor: mutedBg }}
                      >
                        <span>Overview</span>
                        <span className="font-code text-[10.5px]" style={{ color: mutedInk }}>
                          4
                        </span>
                      </div>
                      <div
                        className="flex items-center justify-between px-2.5 py-1.5"
                        style={{ color: mutedInk }}
                      >
                        <span>Pipeline</span>
                        <span className="font-code text-[10.5px]">26</span>
                      </div>
                      <div className="px-2.5 py-1.5" style={{ color: mutedInk }}>
                        Settings
                      </div>
                    </div>
                  </div>

                  <div
                    className="pt-3 text-[11.5px]"
                    style={{ borderTop: `1px solid ${borderCol}`, color: mutedInk }}
                  >
                    Rose Li · Product lead
                  </div>
                </div>
              )}

              <div className="flex-1 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[19px] font-semibold tracking-[-0.02em]">Q2 Pipeline</div>
                    <div className="text-[12.5px]" style={{ color: mutedInk }}>
                      Active contracts closing this month.
                    </div>
                  </div>
                  <span
                    className="rounded-md px-3 py-1.5 text-[12px] font-medium"
                    style={{ backgroundColor: accentBg, color: accentFg }}
                  >
                    + New deal
                  </span>
                </div>

                {/* Target Card */}
                <div
                  className="mt-5 rounded-xl p-4 transition-shadow duration-200"
                  style={{
                    backgroundColor: surfaceBg,
                    border: `1px solid ${borderCol}`,
                    boxShadow: cardShadow,
                  }}
                >
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span style={{ color: mutedInk }}>Quarterly target</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#15803d]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                      On track
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[25px] font-semibold tracking-[-0.025em] tabular-nums">
                        $186k
                      </span>
                      <span className="text-[12.5px]" style={{ color: mutedInk }}>
                        of $250k
                      </span>
                    </div>
                    <span className="font-code text-[12px] font-medium">74.4%</span>
                  </div>
                  <div className="mt-3.5 flex items-center gap-[3px]" aria-hidden="true">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <span
                        key={i}
                        className="h-3.5 flex-1 rounded-[1.5px]"
                        style={{
                          backgroundColor: i < 22 ? accentBg : borderCol,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Closing This Week Rows */}
                <div className="mt-4 space-y-2">
                  {[
                    { name: 'Nordic Pay', stage: 'Contract review', val: '$24,000', due: 'Today' },
                    { name: 'Linear Ops', stage: 'Proposal sent', val: '$18,500', due: 'Thu' },
                    { name: 'Kestrel Cloud', stage: 'Security audit', val: '$14,200', due: 'Fri' },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-shadow duration-200"
                      style={{
                        backgroundColor: surfaceBg,
                        border: `1px solid ${borderCol}`,
                        boxShadow: cardShadow,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-semibold"
                          style={{ backgroundColor: mutedBg }}
                        >
                          {item.name[0]}
                        </span>
                        <div>
                          <div className="text-[13px] font-medium">{item.name}</div>
                          <div className="text-[11.5px]" style={{ color: mutedInk }}>
                            {item.stage}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-code text-[12.5px] font-medium">{item.val}</div>
                        <div className="text-[11px]" style={{ color: mutedInk }}>
                          {item.due}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
