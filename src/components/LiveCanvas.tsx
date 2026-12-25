import { useState, type CSSProperties } from 'react';
import {
  Check,
  LayoutGrid,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Table2,
} from 'lucide-react';
import {
  getCardPreset,
  getControlPreset,
  getDensityPreset,
  getFontPairing,
  type TasteConfig,
} from '../presets';
import { getReadableOn } from '../utils/compilers';

interface LiveCanvasProps {
  config: TasteConfig;
  onToggleMode: (mode: 'light' | 'dark') => void;
  onOpenMobileControls: () => void;
}

type CanvasScreen = 'overview' | 'table' | 'settings';

const ITEMS = [
  { name: 'Nordic Pay', stage: 'Contract review', amount: '$24,000', due: 'Today', status: 'Active' },
  { name: 'Linear Ops', stage: 'Proposal sent', amount: '$18,500', due: 'Thu', status: 'Active' },
  { name: 'Kestrel Cloud', stage: 'Security audit', amount: '$14,200', due: 'Fri', status: 'Review' },
  { name: 'Sora Studio', stage: 'Renewal queued', amount: '$9,400', due: 'Mon', status: 'Paused' },
];

export function LiveCanvas({
  config,
  onToggleMode,
  onOpenMobileControls,
}: LiveCanvasProps) {
  const [screen, setScreen] = useState<CanvasScreen>('overview');
  const [autoSave, setAutoSave] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [savedBanner, setSavedBanner] = useState(false);

  const colors = config.colors[config.previewMode];
  const accentFg = getReadableOn(colors.accent);
  const card = getCardPreset(config.card);
  const control = getControlPreset(config.control);
  const density = getDensityPreset(config.density);
  const fonts = getFontPairing(config.fontPairing);
  const isDark = config.previewMode === 'dark';

  const cardStyle = (compact = false): CSSProperties => {
    const pad = compact ? Math.max(12, density.cardPaddingPx - 4) : density.cardPaddingPx;
    const base: CSSProperties = {
      padding: `${pad}px`,
      borderRadius: `${card.radiusPx}px`,
    };

    switch (card.id) {
      case 'crisp-border':
        return { ...base, backgroundColor: colors.surface, border: `1px solid ${colors.border}` };
      case 'flat-tint':
        return { ...base, backgroundColor: colors.muted, border: '1px solid transparent' };
      case 'soft-elevated':
        return {
          ...base,
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: isDark
            ? '0 8px 24px -10px rgba(0,0,0,0.45)'
            : '0 6px 20px -10px rgba(0,0,0,0.09)',
        };
      case 'brutalist':
        return {
          ...base,
          backgroundColor: colors.surface,
          border: `1.5px solid ${colors.text}`,
          boxShadow: `3px 3px 0 ${colors.border}`,
          borderRadius: '0px',
        };
      case 'minimal-hairline':
        return {
          ...base,
          backgroundColor: 'transparent',
          borderTop: `1px solid ${colors.border}`,
          borderRadius: '0px',
          paddingLeft: 0,
          paddingRight: 0,
        };
    }
  };

  const btnRadius =
    control.buttonRadiusPx === 9999 ? '9999px' : `${control.buttonRadiusPx}px`;

  const primaryBtn: CSSProperties = {
    height: `${density.controlHeightPx}px`,
    padding: '0 14px',
    borderRadius: btnRadius,
    backgroundColor: colors.accent,
    color: accentFg,
    fontSize: '13px',
    fontWeight: 500,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
  };

  const secondaryBtn: CSSProperties = {
    height: `${density.controlHeightPx}px`,
    padding: '0 14px',
    borderRadius: btnRadius,
    backgroundColor: colors.surface,
    color: colors.text,
    border: `1px solid ${colors.border}`,
    fontSize: '13px',
    fontWeight: 500,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
  };

  const inputStyle: CSSProperties = {
    height: `${density.controlHeightPx}px`,
    borderRadius: `${control.inputRadiusPx}px`,
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.surface,
    color: colors.text,
    padding: '0 12px',
    fontSize: '13.5px',
    width: '100%',
    outline: 'none',
  };

  const navItems: Array<{ id: CanvasScreen; label: string; icon: typeof LayoutGrid; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid, count: 4 },
    { id: 'table', label: 'Pipeline', icon: Table2, count: 26 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const isIconRail = config.sidebar === 'compact-icon';
  const isFloatingRail = config.sidebar === 'floating-rail';
  const isTopbarOnly = config.sidebar === 'topbar-only';

  return (
    <main className="flex min-w-0 flex-1 flex-col px-4 py-4 sm:px-8 sm:py-6 lg:px-10">
      {/* Whisper-quiet Canvas Header */}
      <div className="mx-auto mb-5 flex w-full max-w-[960px] items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileControls}
            aria-label="Open controls"
            className="pressable inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-[#e5e5e2] bg-white text-[#18181b] cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center rounded-[10px] bg-[#eaeae7]/80 p-1">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'table', label: 'Table' },
                { id: 'settings', label: 'Settings' },
              ] as const
            ).map((v) => {
              const active = screen === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setScreen(v.id)}
                  className={`pressable rounded-[7px] px-3 py-1 text-[13px] font-medium cursor-pointer ${
                    active
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#6e6e73] hover:text-[#18181b]'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleMode(config.previewMode === 'light' ? 'dark' : 'light')}
          className="pressable inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#e5e5e2] bg-white px-2.5 sm:px-3 text-[12.5px] font-medium text-[#18181b] hover:bg-[#fafaf9] cursor-pointer"
        >
          {config.previewMode === 'light' ? (
            <>
              <Sun className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
              <span>
                Light<span className="hidden sm:inline"> preview</span>
              </span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 shrink-0 text-[#6e6e73]" />
              <span>
                Dark<span className="hidden sm:inline"> preview</span>
              </span>
            </>
          )}
        </button>
      </div>

      {/* Centered, Breathing Live App Preview */}
      <div className="mx-auto flex w-full max-w-[960px] flex-1 items-start">
        <div
          className="flex w-full overflow-hidden rounded-2xl transition-colors duration-200"
          style={{
            minHeight: '620px',
            backgroundColor: colors.bg,
            color: colors.text,
            fontFamily: fonts.bodyCss,
            border: isDark ? '1px solid #26262c' : '1px solid #e5e5e2',
            boxShadow: isDark
              ? '0 24px 60px -24px rgba(0, 0, 0, 0.45)'
              : '0 20px 50px -28px rgba(0, 0, 0, 0.14), 0 1px 3px rgba(0,0,0,0.03)',
          }}
        >
          {/* Preview Sidebar */}
          {!isTopbarOnly && (
            <aside
              className="hidden md:flex shrink-0 flex-col justify-between"
              style={{
                width: isIconRail ? '64px' : '220px',
                margin: isFloatingRail ? '14px 0 14px 14px' : '0',
                padding: isIconRail ? '16px 10px' : '18px 14px',
                backgroundColor: colors.surface,
                border: isFloatingRail ? `1px solid ${colors.border}` : undefined,
                borderRight: !isFloatingRail ? `1px solid ${colors.border}` : undefined,
                borderRadius: isFloatingRail ? `${Math.max(10, card.radiusPx)}px` : '0px',
              }}
            >
              <div>
                <div
                  className={`mb-5 flex items-center ${
                    isIconRail ? 'justify-center' : 'justify-between px-1.5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center text-[11px] font-semibold"
                      style={{
                        backgroundColor: colors.accent,
                        color: accentFg,
                        borderRadius: `${Math.min(control.inputRadiusPx, 6)}px`,
                      }}
                    >
                      A
                    </span>
                    {!isIconRail && (
                      <span
                        style={{
                          fontFamily: fonts.headingCss,
                          fontSize: '15px',
                          fontWeight: 600,
                          letterSpacing: fonts.headingTracking,
                        }}
                      >
                        Atelier
                      </span>
                    )}
                  </div>
                  {!isIconRail && (
                    <Search className="h-3.5 w-3.5" style={{ color: colors.textMuted }} />
                  )}
                </div>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = screen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScreen(item.id)}
                        className={`flex w-full items-center ${
                          isIconRail ? 'justify-center' : 'justify-between px-2.5'
                        } py-2 text-[13px] cursor-pointer`}
                        style={{
                          borderRadius: btnRadius === '9999px' ? '9999px' : `${Math.min(control.buttonRadiusPx, 8)}px`,
                          backgroundColor: active ? colors.muted : 'transparent',
                          color: active ? colors.text : colors.textMuted,
                          fontWeight: active ? 500 : 400,
                        }}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 stroke-[1.7]" />
                          {!isIconRail && item.label}
                        </span>
                        {!isIconRail && item.count !== undefined && (
                          <span
                            style={{
                              fontFamily: fonts.monoCss,
                              fontSize: '11px',
                              color: colors.textMuted,
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div
                className={`flex items-center ${
                  isIconRail ? 'justify-center' : 'gap-2.5 px-1.5'
                } pt-4`}
                style={{ borderTop: `1px solid ${colors.border}` }}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-medium"
                  style={{ backgroundColor: colors.muted, color: colors.text }}
                >
                  RL
                </span>
                {!isIconRail && (
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium">Rose Li</div>
                    <div className="truncate text-[11px]" style={{ color: colors.textMuted }}>
                      Product lead
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* Main Preview Workspace */}
          <div className="flex min-w-0 flex-1 flex-col">
            {isTopbarOnly && (
              <header
                className="flex h-14 items-center justify-between px-6"
                style={{
                  backgroundColor: colors.surface,
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                <div className="flex items-center gap-6">
                  <span
                    style={{
                      fontFamily: fonts.headingCss,
                      fontSize: '15px',
                      fontWeight: 600,
                    }}
                  >
                    Atelier
                  </span>
                  <nav className="flex items-center gap-1">
                    {navItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScreen(item.id)}
                        className="px-2.5 py-1.5 text-[13px] cursor-pointer"
                        style={{
                          borderRadius: `${Math.min(control.buttonRadiusPx, 8)}px`,
                          backgroundColor: screen === item.id ? colors.muted : 'transparent',
                          color: screen === item.id ? colors.text : colors.textMuted,
                          fontWeight: screen === item.id ? 500 : 400,
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </nav>
                </div>
                <span className="text-[12px]" style={{ color: colors.textMuted }}>
                  Rose Li
                </span>
              </header>
            )}

            <div
              className="flex-1"
              style={{ padding: `${density.containerPaddingPx + 4}px` }}
            >
              {screen === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: `${density.sectionGapPx + 4}px` }}>
                  {/* Calm Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1
                        style={{
                          fontFamily: fonts.headingCss,
                          letterSpacing: fonts.headingTracking,
                          fontSize: '22px',
                          fontWeight: 600,
                          lineHeight: 1.2,
                        }}
                      >
                        Q2 Pipeline
                      </h1>
                      <p style={{ fontSize: '13.5px', color: colors.textMuted, marginTop: '4px' }}>
                        Active contracts closing this month.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScreen('settings')}
                      className="pressable"
                      style={primaryBtn}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      New deal
                    </button>
                  </div>

                  {/* Single Quiet Target Card (inspired by Accord's Q2 Target block) */}
                  <div style={cardStyle()}>
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ fontSize: '12px', fontWeight: 500, color: colors.textMuted }}>
                        Quarterly target
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium"
                        style={{ color: colors.success }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: colors.success }}
                        />
                        On track
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span
                          style={{
                            fontFamily: fonts.headingCss,
                            fontSize: '28px',
                            fontWeight: 600,
                            letterSpacing: '-0.025em',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          $186k
                        </span>
                        <span style={{ fontSize: '13.5px', color: colors.textMuted }}>
                          of $250k
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: fonts.monoCss,
                          fontSize: '13px',
                          fontWeight: 500,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        74.4%
                      </span>
                    </div>

                    {/* Minimal Tick Bar */}
                    <div className="mt-4 flex items-center gap-[3px]" aria-hidden="true">
                      {Array.from({ length: 32 }).map((_, i) => (
                        <span
                          key={i}
                          className="h-4 flex-1 rounded-[1.5px]"
                          style={{
                            backgroundColor: i < 24 ? colors.accent : colors.border,
                            opacity: i < 24 ? 0.92 : 0.7,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Clean Activity List */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h2 style={{ fontSize: '13px', fontWeight: 500, color: colors.textMuted }}>
                        Closing this week
                      </h2>
                      <button
                        type="button"
                        onClick={() => setScreen('table')}
                        className="text-[12.5px] font-medium cursor-pointer"
                        style={{ color: colors.textMuted }}
                      >
                        See all
                      </button>
                    </div>

                    <div
                      className="flex flex-col"
                      style={{ gap: card.id === 'minimal-hairline' ? '0px' : '8px' }}
                    >
                      {ITEMS.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between gap-4"
                          style={cardStyle(true)}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center text-xs font-semibold"
                              style={{
                                backgroundColor: colors.muted,
                                color: colors.text,
                                borderRadius: `${Math.min(control.inputRadiusPx, 8)}px`,
                              }}
                            >
                              {item.name[0]}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-[13.5px] font-medium">{item.name}</div>
                              <div
                                className="truncate text-[12px]"
                                style={{ color: colors.textMuted }}
                              >
                                {item.stage}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div
                              style={{
                                fontFamily: fonts.monoCss,
                                fontSize: '13.5px',
                                fontWeight: 500,
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {item.amount}
                            </div>
                            <div style={{ fontSize: '12px', color: colors.textMuted }}>
                              {item.due}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {screen === 'table' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: `${density.sectionGapPx}px` }}>
                  <div>
                    <h1
                      style={{
                        fontFamily: fonts.headingCss,
                        letterSpacing: fonts.headingTracking,
                        fontSize: '22px',
                        fontWeight: 600,
                      }}
                    >
                      Accounts
                    </h1>
                    <p style={{ fontSize: '13.5px', color: colors.textMuted, marginTop: '4px' }}>
                      Live preview of your selected table style and spacing density.
                    </p>
                  </div>

                  <div
                    className="overflow-x-auto"
                    style={
                      config.table === 'card-row'
                        ? undefined
                        : {
                            backgroundColor:
                              config.table === 'hairline-rows' ? 'transparent' : colors.surface,
                            border:
                              config.table === 'hairline-rows'
                                ? 'none'
                                : `1px solid ${colors.border}`,
                            borderRadius: `${card.radiusPx}px`,
                          }
                    }
                  >
                    <table
                      className="w-full text-left"
                      style={{
                        borderCollapse: config.table === 'card-row' ? 'separate' : 'collapse',
                        borderSpacing: config.table === 'card-row' ? '0 8px' : '0',
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            backgroundColor:
                              config.table === 'zebra-striped' || config.table === 'bordered-grid'
                                ? colors.muted
                                : 'transparent',
                            borderBottom:
                              config.table === 'card-row' ? 'none' : `1px solid ${colors.border}`,
                          }}
                        >
                          {['Account', 'Stage', 'Value', 'Due'].map((h) => (
                            <th
                              key={h}
                              style={{
                                padding: '10px 14px',
                                fontSize: '12px',
                                fontWeight: 500,
                                color: colors.textMuted,
                                border:
                                  config.table === 'bordered-grid'
                                    ? `1px solid ${colors.border}`
                                    : undefined,
                              }}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {ITEMS.map((item, idx) => {
                          const isGrid = config.table === 'bordered-grid';
                          const isCard = config.table === 'card-row';
                          const isZebra = config.table === 'zebra-striped';
                          return (
                            <tr
                              key={item.name}
                              style={{
                                height: `${density.rowHeightPx}px`,
                                backgroundColor: isCard
                                  ? colors.surface
                                  : isZebra && idx % 2 === 1
                                    ? colors.muted
                                    : 'transparent',
                                borderBottom:
                                  !isCard && !isGrid && idx < ITEMS.length - 1
                                    ? `1px solid ${colors.border}`
                                    : undefined,
                              }}
                            >
                              <td
                                style={{
                                  padding: '10px 14px',
                                  fontSize: '13.5px',
                                  fontWeight: 500,
                                  border: isGrid ? `1px solid ${colors.border}` : undefined,
                                  borderTop: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderBottom: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderLeft: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderTopLeftRadius: isCard ? `${Math.max(6, card.radiusPx)}px` : undefined,
                                  borderBottomLeftRadius: isCard ? `${Math.max(6, card.radiusPx)}px` : undefined,
                                }}
                              >
                                {item.name}
                              </td>
                              <td
                                style={{
                                  padding: '10px 14px',
                                  fontSize: '13px',
                                  color: colors.textMuted,
                                  border: isGrid ? `1px solid ${colors.border}` : undefined,
                                  borderTop: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderBottom: isCard ? `1px solid ${colors.border}` : undefined,
                                }}
                              >
                                {item.stage}
                              </td>
                              <td
                                style={{
                                  padding: '10px 14px',
                                  fontSize: '13px',
                                  fontFamily: fonts.monoCss,
                                  fontVariantNumeric: 'tabular-nums',
                                  border: isGrid ? `1px solid ${colors.border}` : undefined,
                                  borderTop: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderBottom: isCard ? `1px solid ${colors.border}` : undefined,
                                }}
                              >
                                {item.amount}
                              </td>
                              <td
                                style={{
                                  padding: '10px 14px',
                                  fontSize: '12.5px',
                                  color: colors.textMuted,
                                  border: isGrid ? `1px solid ${colors.border}` : undefined,
                                  borderTop: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderBottom: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderRight: isCard ? `1px solid ${colors.border}` : undefined,
                                  borderTopRightRadius: isCard ? `${Math.max(6, card.radiusPx)}px` : undefined,
                                  borderBottomRightRadius: isCard ? `${Math.max(6, card.radiusPx)}px` : undefined,
                                }}
                              >
                                {item.due}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {screen === 'settings' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSavedBanner(true);
                    setTimeout(() => setSavedBanner(false), 1800);
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: `${density.sectionGapPx}px`,
                    maxWidth: '520px',
                  }}
                >
                  <div>
                    <h1
                      style={{
                        fontFamily: fonts.headingCss,
                        letterSpacing: fonts.headingTracking,
                        fontSize: '22px',
                        fontWeight: 600,
                      }}
                    >
                      Workspace
                    </h1>
                    <p style={{ fontSize: '13.5px', color: colors.textMuted, marginTop: '4px' }}>
                      Manage defaults for your team workspace.
                    </p>
                  </div>

                  <div style={{ ...cardStyle(), display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium">
                        Workspace name
                      </label>
                      <input type="text" defaultValue="Atelier Studio" style={inputStyle} />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium">
                        Primary contact
                      </label>
                      <input type="email" defaultValue="rose@atelier.co" style={inputStyle} />
                    </div>

                    <div
                      className="flex items-center justify-between pt-3"
                      style={{ borderTop: `1px solid ${colors.border}` }}
                    >
                      <div>
                        <div className="text-[13px] font-medium">Auto-archive closed deals</div>
                        <div className="text-[12px]" style={{ color: colors.textMuted }}>
                          Move signed contracts after 14 days
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoSave}
                        onClick={() => setAutoSave((v) => !v)}
                        className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                        style={{
                          backgroundColor: autoSave ? colors.accent : colors.border,
                        }}
                      >
                        <span
                          className="inline-block h-3.5 w-3.5 rounded-full transition-transform"
                          style={{
                            backgroundColor: autoSave ? accentFg : colors.surface,
                            transform: autoSave ? 'translateX(19px)' : 'translateX(3px)',
                          }}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[13px] font-medium">Weekly digest</div>
                        <div className="text-[12px]" style={{ color: colors.textMuted }}>
                          Summary every Monday morning
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={weeklyDigest}
                        onClick={() => setWeeklyDigest((v) => !v)}
                        className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                        style={{
                          backgroundColor: weeklyDigest ? colors.accent : colors.border,
                        }}
                      >
                        <span
                          className="inline-block h-3.5 w-3.5 rounded-full transition-transform"
                          style={{
                            backgroundColor: weeklyDigest ? accentFg : colors.surface,
                            transform: weeklyDigest ? 'translateX(19px)' : 'translateX(3px)',
                          }}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px]" style={{ color: colors.success }}>
                      {savedBanner && (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Saved
                        </>
                      )}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setScreen('overview')}
                        className="pressable"
                        style={secondaryBtn}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="pressable" style={primaryBtn}>
                        Save changes
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
