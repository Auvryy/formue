import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Columns2,
  Layers,
  PanelLeft,
  PanelTop,
  RotateCcw,
  Square,
  Table2,
  X,
} from 'lucide-react';
import {
  ANTI_TASTE_RULES,
  CARD_PRESETS,
  CONTROL_PRESETS,
  DENSITY_PRESETS,
  FONT_PAIRINGS,
  SIDEBAR_PRESETS,
  TABLE_PRESETS,
  type SidebarPresetId,
  type TasteConfig,
} from '../presets';

interface SidebarControlsProps {
  config: TasteConfig;
  onChange: (updater: (prev: TasteConfig) => TasteConfig) => void;
  onReset: () => void;
  onOpenExport: () => void;
  onGoHome: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

type PanelTab = 'surface' | 'type' | 'rules';

const ACCENT_SWATCHES = [
  { id: 'ink', name: 'Black', light: '#18181B', dark: '#F4F4F5' },
  { id: 'blue', name: 'Blue', light: '#2563EB', dark: '#60A5FA' },
  { id: 'pine', name: 'Pine', light: '#0F766E', dark: '#2DD4BF' },
  { id: 'ochre', name: 'Ochre', light: '#B45309', dark: '#E5A952' },
  { id: 'clay', name: 'Clay', light: '#C2410C', dark: '#F06543' },
];

function sidebarIcon(id: SidebarPresetId) {
  switch (id) {
    case 'flush-left':
      return PanelLeft;
    case 'floating-rail':
      return Columns2;
    case 'compact-icon':
      return Layers;
    case 'topbar-only':
      return PanelTop;
  }
}

export function SidebarControls({
  config,
  onChange,
  onReset,
  onOpenExport,
  onGoHome,
  mobileOpen,
  onCloseMobile,
}: SidebarControlsProps) {
  const [tab, setTab] = useState<PanelTab>('surface');

  const toggleBan = (id: string) => {
    onChange((prev) => {
      const exists = prev.bannedRuleIds.includes(id);
      return {
        ...prev,
        bannedRuleIds: exists
          ? prev.bannedRuleIds.filter((r) => r !== id)
          : [...prev.bannedRuleIds, id],
      };
    });
  };

  const setAccent = (lightHex: string, darkHex: string) => {
    onChange((prev) => ({
      ...prev,
      colors: {
        light: { ...prev.colors.light, accent: lightHex },
        dark: { ...prev.colors.dark, accent: darkHex },
      },
    }));
  };

  const activeAccent = config.colors[config.previewMode].accent.toUpperCase();

  const panel = (
    <div className="flex h-full flex-col rounded-2xl border border-[#e7e7e4] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_28px_-18px_rgba(0,0,0,0.08)]">
      {/* Brand Header (Accord-inspired quiet editorial mark) */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <button
          type="button"
          onClick={onGoHome}
          title="Back to overview"
          className="pressable flex items-center gap-2.5 cursor-pointer text-left"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-[#18181b]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7H7v4h8.5c.83 0 1.5.67 1.5 1.5S16.33 14 15.5 14H7v4.5c0 .83-.67 1.5-1.5 1.5S4 19.33 4 18.5v-13Z" />
          </svg>
          <span className="font-wordmark text-[21px] font-semibold leading-none tracking-[-0.02em] text-[#18181b]">
            formue
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            title="Reset to defaults"
            aria-label="Reset to defaults"
            className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ecece9] bg-white text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close panel"
            className="pressable inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-[#ecece9] bg-white text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Segmented Control — exact Accord soft pill track */}
      <div className="px-5 pb-4">
        <div
          role="tablist"
          aria-label="Design controls"
          className="grid grid-cols-3 rounded-[10px] bg-[#f2f2f0] p-1"
        >
          {(
            [
              { id: 'surface', label: 'Surface' },
              { id: 'type', label: 'Style' },
              { id: 'rules', label: 'Rules' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`pressable rounded-[7px] py-1.5 text-[13px] font-medium cursor-pointer ${
                  active
                    ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#6e6e73] hover:text-[#18181b]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet Scrollable List */}
      <div className="flex-1 overflow-y-auto px-5 pb-5">
        {tab === 'surface' && (
          <div className="space-y-6">
            {/* Navigation */}
            <section>
              <div className="mb-2 px-1 text-[12px] font-medium text-[#8a8a90]">
                Navigation
              </div>
              <div className="space-y-0.5">
                {SIDEBAR_PRESETS.map((preset) => {
                  const Icon = sidebarIcon(preset.id);
                  const active = config.sidebar === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, sidebar: preset.id }))}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] cursor-pointer ${
                        active
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#48484d] hover:bg-[#f7f7f5] hover:text-[#18181b]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 stroke-[1.7] ${
                            active ? 'text-[#18181b]' : 'text-[#8a8a90]'
                          }`}
                        />
                        {preset.shortLabel}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-[#18181b]" />}
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-[#efefec]" />

            {/* Cards */}
            <section>
              <div className="mb-2 px-1 text-[12px] font-medium text-[#8a8a90]">Cards</div>
              <div className="space-y-0.5">
                {CARD_PRESETS.map((preset) => {
                  const active = config.card === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, card: preset.id }))}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] cursor-pointer ${
                        active
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#48484d] hover:bg-[#f7f7f5] hover:text-[#18181b]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Square
                          className={`h-3.5 w-3.5 stroke-[1.7] ${
                            active ? 'text-[#18181b]' : 'text-[#8a8a90]'
                          }`}
                        />
                        {preset.shortLabel}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-[#18181b]" />}
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-[#efefec]" />

            {/* Tables */}
            <section>
              <div className="mb-2 px-1 text-[12px] font-medium text-[#8a8a90]">Tables</div>
              <div className="space-y-0.5">
                {TABLE_PRESETS.map((preset) => {
                  const active = config.table === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, table: preset.id }))}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] cursor-pointer ${
                        active
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#48484d] hover:bg-[#f7f7f5] hover:text-[#18181b]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Table2
                          className={`h-3.5 w-3.5 stroke-[1.7] ${
                            active ? 'text-[#18181b]' : 'text-[#8a8a90]'
                          }`}
                        />
                        {preset.shortLabel}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-[#18181b]" />}
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-[#efefec]" />

            {/* Density (3 buttons, strict 4px/8px scale) */}
            <section>
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[12px] font-medium text-[#8a8a90]">Density</span>
                <span className="font-code text-[11px] text-[#9a9aa0]">4 / 8px</span>
              </div>
              <div className="grid grid-cols-3 rounded-[10px] bg-[#f2f2f0] p-1">
                {DENSITY_PRESETS.map((d) => {
                  const active = config.density === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, density: d.id }))}
                      className={`pressable rounded-[7px] py-1.5 text-[12.5px] font-medium cursor-pointer ${
                        active
                          ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'text-[#6e6e73] hover:text-[#18181b]'
                      }`}
                    >
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Corners */}
            <section>
              <div className="mb-2 px-1 text-[12px] font-medium text-[#8a8a90]">Corners</div>
              <div className="grid grid-cols-4 rounded-[10px] bg-[#f2f2f0] p-1">
                {CONTROL_PRESETS.map((c) => {
                  const active = config.control === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, control: c.id }))}
                      className={`pressable rounded-[7px] py-1.5 text-[12px] font-medium cursor-pointer ${
                        active
                          ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'text-[#6e6e73] hover:text-[#18181b]'
                      }`}
                    >
                      {c.shortLabel}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {tab === 'type' && (
          <div className="space-y-6">
            {/* Typography */}
            <section>
              <div className="mb-2 px-1 text-[12px] font-medium text-[#8a8a90]">
                Typography
              </div>
              <div className="space-y-0.5">
                {FONT_PAIRINGS.map((fp) => {
                  const active = config.fontPairing === fp.id;
                  return (
                    <button
                      key={fp.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, fontPairing: fp.id }))}
                      className={`pressable flex w-full items-center justify-between rounded-lg px-2.5 py-2.5 text-left cursor-pointer ${
                        active
                          ? 'bg-[#f0f0ee] text-[#18181b]'
                          : 'text-[#48484d] hover:bg-[#f7f7f5] hover:text-[#18181b]'
                      }`}
                    >
                      <div>
                        <div
                          className="text-[14px] font-medium leading-tight"
                          style={{ fontFamily: fp.headingCss }}
                        >
                          {fp.headingFont}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-[#8a8a90]">
                          {fp.bodyFont} &amp; {fp.monoFont}
                        </div>
                      </div>
                      {active && <Check className="h-3.5 w-3.5 text-[#18181b]" />}
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-[#efefec]" />

            {/* Preview Accent */}
            <section>
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="text-[12px] font-medium text-[#8a8a90]">Preview accent</span>
                <span className="font-code text-[11px] text-[#9a9aa0]">{activeAccent}</span>
              </div>
              <div className="flex items-center gap-2 px-1">
                {ACCENT_SWATCHES.map((sw) => {
                  const hex = config.previewMode === 'light' ? sw.light : sw.dark;
                  const active = activeAccent === hex.toUpperCase();
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      title={sw.name}
                      aria-label={`Set preview accent to ${sw.name}`}
                      onClick={() => setAccent(sw.light, sw.dark)}
                      className={`pressable flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer ${
                        active ? 'border-[#18181b] ring-2 ring-[#18181b]/15' : 'border-black/10'
                      }`}
                      style={{ backgroundColor: hex }}
                    >
                      {active && (
                        <Check
                          className={`h-3.5 w-3.5 stroke-[2.5] ${
                            sw.id === 'ink' && config.previewMode === 'dark'
                              ? 'text-[#18181b]'
                              : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {tab === 'rules' && (
          <section>
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[12px] font-medium text-[#8a8a90]">Anti-Taste bans</span>
              <span className="font-code text-[11px] text-[#9a9aa0]">
                {config.bannedRuleIds.length} active
              </span>
            </div>
            <div className="space-y-0.5">
              {ANTI_TASTE_RULES.slice(0, 8).map((rule) => {
                const enabled = config.bannedRuleIds.includes(rule.id);
                return (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => toggleBan(rule.id)}
                    className="pressable flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] text-[#2c2c30] hover:bg-[#f7f7f5] cursor-pointer"
                  >
                    <span className={enabled ? 'font-medium text-[#18181b]' : 'text-[#8a8a90]'}>
                      {rule.label}
                    </span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                        enabled
                          ? 'border-[#18181b] bg-[#18181b] text-white'
                          : 'border-[#d4d4d0] bg-white'
                      }`}
                    >
                      {enabled && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Footer Primary Action — Crisp Monochrome Black */}
      <div className="border-t border-[#efefec] p-4">
        <button
          type="button"
          onClick={onOpenExport}
          className="pressable flex h-10 w-full items-center justify-between rounded-xl bg-[#18181b] px-4 text-[13.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
        >
          <span>Export SKILL.md</span>
          <ArrowUpRight className="h-4 w-4 opacity-75" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block h-[100dvh] w-[308px] shrink-0 p-4 sticky top-0">
        {panel}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex p-3 lg:hidden">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[300px] max-w-[88vw]">{panel}</div>
        </div>
      )}
    </>
  );
}
