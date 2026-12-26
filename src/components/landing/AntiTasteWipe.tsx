import { useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function AntiTasteWipe() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [splitPct, setSplitPct] = useState(28);
  const [userControlled, setUserControlled] = useState(false);
  const draggingRef = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSplitPct(74);
      return;
    }

    const onScroll = () => {
      if (userControlled || draggingRef.current) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = clamp((vh * 0.78 - rect.top) / (vh * 0.65), 0, 1);
      setSplitPct(18 + raw * 64);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [userControlled]);

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    setSplitPct(clamp(((clientX - rect.left) / rect.width) * 100, 8, 92));
  };

  return (
    <section
      ref={sectionRef}
      id="guardrails"
      className="mx-auto w-full max-w-[1120px] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <h2 className="font-wordmark text-[34px] font-medium leading-[1.08] tracking-[-0.025em] text-[#18181b] sm:text-[46px]">
            Agents obey prohibitions{' '}
            <span className="text-[#6e6e73]">better than adjectives.</span>
          </h2>
        </div>
        <div className="md:col-span-5">
          <p className="text-[15px] leading-[1.6] text-[#6e6e73]">
            Toggle explicit Anti-Taste bans—no purple gradients, no nested card boxes, no arbitrary spacing—and compile them into hard rules. Drag or scroll to compare.
          </p>
        </div>
      </div>

      {/* Clip-Path Scrub Comparison Stage */}
      <div
        ref={stageRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          setUserControlled(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        role="slider"
        tabIndex={0}
        aria-label="Compare generic AI UI against formue calibrated taste"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(splitPct)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            setUserControlled(true);
            setSplitPct((v) => clamp(v - 6, 8, 92));
          } else if (e.key === 'ArrowRight') {
            setUserControlled(true);
            setSplitPct((v) => clamp(v + 6, 8, 92));
          }
        }}
        className="relative h-[390px] sm:h-[410px] w-full select-none overflow-hidden rounded-2xl border border-[#e3e3de] bg-white shadow-[0_18px_48px_-28px_rgba(24,24,27,0.16)] cursor-ew-resize touch-pan-y"
      >
        {/* UNDERNEATH: Generic AI Slop */}
        <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-[#eef2ff] via-[#f5f3ff] to-[#fdf4ff] p-4 sm:p-10">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-purple-100 px-2.5 py-1 text-[10.5px] sm:px-3 sm:text-[11px] font-semibold text-purple-700">
              Without rules · Generic AI output
            </span>
            <span className="shrink-0 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-3 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-white shadow-[0_8px_24px_rgba(139,92,246,0.45)]">
              Launch Magic
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {[
              { title: 'Ultra Uptime', val: '99.99%', sub: 'Blazingly fast AI cloud' },
              { title: 'Smart Growth', val: '+420%', sub: 'Next-gen synergy' },
              { title: 'Active Users', val: '100k+', sub: 'Powered by HyperCloud' },
            ].map((item, idx) => (
              <div
                key={item.title}
                className={`rounded-2xl border border-purple-200/80 bg-white/80 p-3 sm:p-4 shadow-[0_14px_32px_rgba(99,102,241,0.16)] ${
                  idx === 2 ? 'hidden sm:block' : ''
                }`}
              >
                <div className="rounded-xl bg-purple-50/90 p-2.5 sm:p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-600">
                    {item.title}
                  </div>
                  <div className="mt-1 bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-xl sm:text-2xl font-extrabold text-transparent">
                    {item.val}
                  </div>
                  <div className="mt-1 text-[11px] text-purple-400">{item.sub}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-[11px] sm:text-xs font-medium text-purple-500/80">
            Glowing purple gradients · Nested cards · Heavy shadows · Placeholder stats
          </div>
        </div>

        {/* REVEALED: formue Calibrated Light Taste */}
        <div
          className="absolute inset-0 flex flex-col justify-between bg-white p-4 sm:p-10"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-code rounded-md border border-[#e6e6e2] bg-[#f7f7f5] px-2 py-1 text-[10.5px] sm:px-2.5 sm:text-[11px] font-medium text-[#18181b]">
              With formue · Calibrated taste
            </span>
            <span className="shrink-0 rounded-full bg-[#18181b] px-3 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-medium text-white">
              + New release
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 border-y border-[#ecece8] py-4 sm:py-7 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="text-[12px] font-medium text-[#6e6e73]">Median P95 latency</div>
              <div className="mt-2 font-code text-[34px] font-medium leading-none tracking-[-0.03em] text-[#18181b] tabular-nums">
                24.6 ms
              </div>
              <div className="mt-2 text-[12.5px] text-[#6e6e73]">
                Down 3.1 ms across 4 European edge clusters
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:col-span-7 sm:border-l sm:border-[#ecece8] sm:pl-6">
              {[
                { name: 'edge-router-eu', meta: 'v4.18.2 · eu-central-1', val: '14 ms' },
                { name: 'ledger-sync', meta: 'v2.9.0 · us-east-1', val: '31 ms' },
                { name: 'billing-worker', meta: 'v2.11.4 · us-west-2', val: '27 ms' },
              ].map((row) => (
                <div key={row.name} className="flex items-center justify-between text-[13px]">
                  <div>
                    <span className="font-code font-medium text-[#18181b]">{row.name}</span>
                    <span className="ml-2 hidden sm:inline text-[12px] text-[#8a8a90]">
                      {row.meta}
                    </span>
                  </div>
                  <span className="font-code text-[12.5px] text-[#18181b] tabular-nums">
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="font-code text-[11.5px] text-[#6e6e73]">
            1px hairlines · Strict 4/8px rhythm · Real metrics · Zero gradient noise
          </div>
        </div>

        {/* Crisp Vertical Drafting Hairline & Grip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#18181b]"
          style={{ left: `${splitPct}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#18181b] bg-white text-[#18181b] shadow-[0_4px_14px_rgba(0,0,0,0.12)]">
            <MoveHorizontal className="h-4 w-4 stroke-[1.75]" />
          </div>
        </div>
      </div>
    </section>
  );
}
