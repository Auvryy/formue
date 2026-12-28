import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileCode2,
  Redo2,
  RotateCcw,
  Undo2,
  X,
} from 'lucide-react';
import {
  ANTI_TASTE_RULES,
  CARD_PRESETS,
  COLOR_PALETTES,
  CONTROL_PRESETS,
  DENSITY_PRESETS,
  FONT_PAIRINGS,
  getColorPalette,
  SIDEBAR_PRESETS,
  TABLE_PRESETS,
  THEME_PRESETS,
  type CardPresetId,
  type ColorTokens,
  type LookPreset,
  type PageTemplateId,
  type SidebarPresetId,
  type TablePresetId,
  type TasteConfig,
  type ThemeStyleId,
} from '../presets';
import { PageTemplateStrip } from './PageTemplateStrip';
import { LookGalleryGrid } from './LookGalleryGrid';
import { contrastRatio, normalizeHex } from '../core/color';
import {
  MAX_CUSTOM_BANS,
  MAX_CUSTOM_BAN_LENGTH,
  sanitizeCustomRule,
  type TasteKitV1,
} from '../core/schema';
import { DOMAIN_ADDONS, getDomainAddon } from '../registry/loadAddons';
import { STARTER_KITS } from '../registry/loadKits';
import { MAX_SAVED_TASTES, type SavedTasteEntry } from '../utils/savedTastes';

interface SidebarControlsProps {
  config: TasteConfig;
  activeKit: TasteKitV1 | null;
  activeTemplate: PageTemplateId;
  isDirty: boolean;
  onChange: (updater: (prev: TasteConfig) => TasteConfig) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
  onSelectKit: (kit: TasteKitV1) => void;
  savedTastes: SavedTasteEntry[];
  onSavePreset: (name: string) => void;
  onLoadSavedPreset: (entry: SavedTasteEntry) => void;
  onDeleteSavedPreset: (id: string) => void;
  onReset: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onOpenExport: () => void;
  onOpenCssImport: () => void;
  onGoKits: () => void;
  desktopVisible?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

type PanelTab = 'surface' | 'style' | 'rules';

const ACCENT_SWATCHES = [
  { id: 'ink', name: 'Ink', light: '#1B1B1F', dark: '#E3E5E9' },
  { id: 'pine', name: 'Pine', light: '#1E5647', dark: '#5EC2A6' },
  { id: 'cobalt', name: 'Cobalt', light: '#1C4E9E', dark: '#6FA8F5' },
  { id: 'ochre', name: 'Ochre', light: '#8C5214', dark: '#DFA459' },
  { id: 'vermilion', name: 'Vermilion', light: '#BF2D14', dark: '#F26344' },
  { id: 'plum', name: 'Plum', light: '#7D2F57', dark: '#D480AB' },
  { id: 'olive', name: 'Olive', light: '#4F5D24', dark: '#AEB866' },
];

const FINE_TUNE_FIELDS: ReadonlyArray<{ key: keyof ColorTokens; label: string }> = [
  { key: 'bg', label: 'Canvas' },
  { key: 'surface', label: 'Surface' },
  { key: 'border', label: 'Border' },
  { key: 'text', label: 'Ink' },
  { key: 'accent', label: 'Accent' },
];

function ThemePreview({ id, active }: { id: ThemeStyleId; active: boolean }) {
  const barStrong = active ? 'bg-[#18181b]' : 'bg-[#6e6e73]';
  const barSoft = active ? 'bg-[#18181b]/30' : 'bg-[#6e6e73]/30';
  const borderStrong = active ? 'border-[#18181b]' : 'border-[#6e6e73]';
  const borderSoft = active ? 'border-[#18181b]/45' : 'border-[#b4b4ae]';

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[18px] w-[28px] shrink-0 items-center justify-center"
    >
      {id === 'minimalist' && (
        <span
          className={`flex h-[14px] w-[24px] flex-col justify-center gap-[2.5px] rounded-[2px] border bg-white px-[3.5px] ${borderSoft}`}
        >
          <span className={`h-[1.5px] w-[9px] rounded-[0.5px] ${barStrong}`} />
          <span className={`h-[1.5px] w-[14px] rounded-[0.5px] ${barSoft}`} />
        </span>
      )}

      {id === 'tonal' && (
        <span
          className={`relative flex h-[14px] w-[24px] flex-col justify-center gap-[2px] rounded-[6px] border px-[3.5px] shadow-[0_1.5px_3px_rgba(24,24,27,0.12)] ${
            active ? 'border-[#18181b]/30 bg-[#e6e6e2]' : 'border-[#d4d4d0] bg-[#efefec]'
          }`}
        >
          <span className={`h-[1.5px] w-[9px] rounded-full ${barStrong}`} />
          <span className={`h-[1.5px] w-[12px] rounded-full ${barSoft}`} />
          <span className={`absolute right-[2.5px] bottom-[2.5px] h-[3.5px] w-[3.5px] rounded-full ${barStrong}`} />
        </span>
      )}

      {id === 'skeuomorphic' && (
        <span
          className={`flex h-[14px] w-[24px] flex-col justify-center gap-[2px] rounded-[4px] border bg-[#f5f5f3] px-[3.5px] shadow-[inset_0_1px_0_#ffffff,0_1.5px_2px_rgba(24,24,27,0.16)] ${borderSoft}`}
        >
          <span className={`h-[1.5px] w-[10px] rounded-[1px] ${barStrong}`} />
          <span className={`h-[1.5px] w-[13px] rounded-[1px] ${barSoft}`} />
        </span>
      )}

      {id === 'neubrutalist' && (
        <span
          className={`flex h-[12px] w-[22px] -translate-x-[1px] -translate-y-[1px] flex-col justify-center gap-[2px] rounded-none border-[1.5px] bg-white px-[3px] ${
            active
              ? 'border-[#18181b] shadow-[2px_2px_0_0_#18181b]'
              : 'border-[#52525b] shadow-[2px_2px_0_0_#52525b]'
          }`}
        >
          <span className={`h-[1.5px] w-[8px] rounded-none ${barStrong}`} />
          <span className={`h-[1.5px] w-[12px] rounded-none ${barSoft}`} />
        </span>
      )}

      {id === 'glassmorphic' && (
        <span className="relative inline-flex h-[15px] w-[24px] items-center justify-center overflow-hidden rounded-[4px] border border-[#d4d4d0] bg-[#e5e5e1]">
          <span className="absolute -left-[2px] -top-[2px] h-[9px] w-[9px] rounded-full bg-[#18181b]/18" />
          <span className="absolute -right-[1px] -bottom-[2px] h-[8px] w-[8px] rounded-full bg-[#18181b]/14" />
          <span
            className={`relative flex h-[11px] w-[18px] flex-col justify-center gap-[2px] rounded-[3px] border bg-white/75 px-[2.5px] ${
              active ? 'border-[#18181b]/55' : 'border-white/90'
            }`}
          >
            <span className={`h-[1.5px] w-[7px] rounded-full ${barStrong}`} />
            <span className={`h-[1.5px] w-[10px] rounded-full ${barSoft}`} />
          </span>
        </span>
      )}

      {id === 'bento' && (
        <span className="grid h-[15px] w-[24px] grid-cols-3 grid-rows-2 gap-[2px]">
          <span className={`col-span-2 row-span-2 rounded-[3.5px] border bg-[#e8e8e4] ${borderSoft}`} />
          <span className={`rounded-[2.5px] border bg-white ${borderSoft}`} />
          <span className={`rounded-[2.5px] ${barStrong}`} />
        </span>
      )}

      {id === 'claymorphic' && (
        <span
          className={`flex h-[14px] w-[24px] flex-col justify-center gap-[2px] rounded-[7px] border bg-[#f7f7f5] px-[4px] shadow-[inset_0_-2px_2px_rgba(24,24,27,0.12),inset_0_1.5px_1.5px_#ffffff,0_2px_3px_rgba(24,24,27,0.14)] ${borderSoft}`}
        >
          <span className={`h-[1.5px] w-[8px] rounded-full ${barStrong}`} />
          <span className={`h-[1.5px] w-[12px] rounded-full ${barSoft}`} />
        </span>
      )}

      {id === 'terminal' && (
        <span
          className={`flex h-[14px] w-[24px] items-center gap-[2px] rounded-none border bg-[#18181b] px-[3px] ${borderStrong}`}
        >
          <span className="font-code text-[7.5px] font-semibold leading-none text-white">&gt;</span>
          <span className="h-[1.5px] w-[7px] bg-white/75" />
          <span className="h-[5px] w-[2px] bg-white" />
        </span>
      )}
    </span>
  );
}

function NavigationPreview({ id, active }: { id: SidebarPresetId; active: boolean }) {
  const frameBorder = active ? 'border-[#18181b]/55' : 'border-[#d4d4d0]';
  const stroke = active ? 'border-[#18181b]/55' : 'border-[#b4b4ae]';
  const barStrong = active ? 'bg-[#18181b]' : 'bg-[#6e6e73]';
  const barSoft = active ? 'bg-[#18181b]/30' : 'bg-[#6e6e73]/30';

  return (
    <span
      aria-hidden="true"
      className={`relative inline-block h-[18px] w-[28px] shrink-0 overflow-hidden rounded-[3px] border bg-[#f5f5f4] ${frameBorder}`}
    >
      {id === 'flush-left' && (
        <>
          <span
            className={`absolute inset-y-0 left-0 flex w-[8px] flex-col gap-[2px] border-r bg-white px-[1.5px] pt-[3px] ${stroke}`}
          >
            <span className={`h-[1.5px] w-full rounded-[0.5px] ${barStrong}`} />
            <span className={`h-[1.5px] w-[4px] rounded-[0.5px] ${barSoft}`} />
            <span className={`h-[1.5px] w-[3px] rounded-[0.5px] ${barSoft}`} />
          </span>
          <span className={`absolute top-[4px] left-[11px] h-[2px] w-[9px] rounded-[0.5px] ${barSoft}`} />
          <span className={`absolute top-[8px] left-[11px] h-[5px] w-[12px] rounded-[1px] bg-white border ${stroke}`} />
        </>
      )}

      {id === 'floating-rail' && (
        <>
          <span
            className={`absolute inset-y-[2px] left-[2px] flex w-[7px] flex-col gap-[1.5px] rounded-[1.5px] border bg-white px-[1px] pt-[2px] ${stroke}`}
          >
            <span className={`h-[1.5px] w-full rounded-[0.5px] ${barStrong}`} />
            <span className={`h-[1.5px] w-[3px] rounded-[0.5px] ${barSoft}`} />
          </span>
          <span className={`absolute top-[4px] left-[12px] h-[2px] w-[9px] rounded-[0.5px] ${barSoft}`} />
          <span className={`absolute top-[8px] left-[12px] h-[5px] w-[11px] rounded-[1px] border bg-white ${stroke}`} />
        </>
      )}

      {id === 'compact-icon' && (
        <>
          <span
            className={`absolute inset-y-0 left-0 flex w-[5.5px] flex-col items-center gap-[2px] border-r bg-white pt-[3px] ${stroke}`}
          >
            <span className={`h-[2px] w-[2px] rounded-[0.5px] ${barStrong}`} />
            <span className={`h-[2px] w-[2px] rounded-[0.5px] ${barSoft}`} />
            <span className={`h-[2px] w-[2px] rounded-[0.5px] ${barSoft}`} />
          </span>
          <span className={`absolute top-[4px] left-[8.5px] h-[2px] w-[11px] rounded-[0.5px] ${barSoft}`} />
          <span className={`absolute top-[8px] left-[8.5px] h-[5px] w-[14.5px] rounded-[1px] border bg-white ${stroke}`} />
        </>
      )}

      {id === 'topbar-only' && (
        <>
          <span
            className={`absolute inset-x-0 top-0 flex h-[5px] items-center justify-between border-b bg-white px-[2.5px] ${stroke}`}
          >
            <span className={`h-[2px] w-[3px] rounded-[0.5px] ${barStrong}`} />
            <span className="flex items-center gap-[1.5px]">
              <span className={`h-[1.5px] w-[3.5px] rounded-[0.5px] ${barSoft}`} />
              <span className={`h-[1.5px] w-[3.5px] rounded-[0.5px] ${barSoft}`} />
            </span>
          </span>
          <span className={`absolute top-[8px] left-[3px] h-[6px] w-[20px] rounded-[1px] border bg-white ${stroke}`} />
        </>
      )}
    </span>
  );
}

function CardPreview({ id, active }: { id: CardPresetId; active: boolean }) {
  const barStrong = active ? 'bg-[#18181b]' : 'bg-[#6e6e73]';
  const barSoft = active ? 'bg-[#18181b]/28' : 'bg-[#6e6e73]/28';

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[18px] w-[28px] shrink-0 items-center justify-center"
    >
      {id === 'crisp-border' && (
        <span
          className={`flex h-[14px] w-[24px] flex-col justify-center gap-[2.5px] rounded-[3px] border bg-white px-[3.5px] ${
            active ? 'border-[#18181b]' : 'border-[#6e6e73]'
          }`}
        >
          <span className={`h-[1.5px] w-[10px] rounded-[0.5px] ${barStrong}`} />
          <span className={`h-[1.5px] w-[14px] rounded-[0.5px] ${barSoft}`} />
        </span>
      )}

      {id === 'flat-tint' && (
        <span
          className={`flex h-[14px] w-[24px] flex-col justify-center gap-[2.5px] rounded-[3px] px-[3.5px] ${
            active ? 'bg-[#d0d0ca]' : 'bg-[#e1e1dc]'
          }`}
        >
          <span className={`h-[1.5px] w-[10px] rounded-[0.5px] ${barStrong}`} />
          <span className={`h-[1.5px] w-[14px] rounded-[0.5px] ${barSoft}`} />
        </span>
      )}

      {id === 'soft-elevated' && (
        <span
          className={`flex h-[13px] w-[22px] -translate-y-[0.5px] flex-col justify-center gap-[2px] rounded-[3px] border bg-white px-[3px] shadow-[0_2px_4px_-1px_rgba(24,24,27,0.28),0_1px_1.5px_rgba(24,24,27,0.12)] ${
            active ? 'border-[#18181b]/30' : 'border-[#d4d4d0]'
          }`}
        >
          <span className={`h-[1.5px] w-[9px] rounded-[0.5px] ${barStrong}`} />
          <span className={`h-[1.5px] w-[13px] rounded-[0.5px] ${barSoft}`} />
        </span>
      )}

      {id === 'brutalist' && (
        <span
          className={`flex h-[12px] w-[21px] -translate-x-[1px] -translate-y-[1px] flex-col justify-center gap-[2px] rounded-none border bg-white px-[3px] ${
            active
              ? 'border-[#18181b] shadow-[2px_2px_0_0_#18181b]'
              : 'border-[#52525b] shadow-[2px_2px_0_0_#52525b]'
          }`}
        >
          <span className={`h-[1.5px] w-[9px] rounded-none ${barStrong}`} />
          <span className={`h-[1.5px] w-[12px] rounded-none ${barSoft}`} />
        </span>
      )}

      {id === 'minimal-hairline' && (
        <span
          className={`flex h-[14px] w-[24px] flex-col justify-start gap-[3px] border-t-[1.5px] pt-[3.5px] ${
            active ? 'border-[#18181b]' : 'border-[#6e6e73]'
          }`}
        >
          <span className={`h-[1.5px] w-[12px] rounded-[0.5px] ${barStrong}`} />
          <span className={`h-[1.5px] w-[18px] rounded-[0.5px] ${barSoft}`} />
        </span>
      )}
    </span>
  );
}

function TablePreview({ id, active }: { id: TablePresetId; active: boolean }) {
  const line = active ? 'border-[#18181b]/55' : 'border-[#b4b4ae]';
  const lineStrong = active ? 'border-[#18181b]' : 'border-[#6e6e73]';
  const barStrong = active ? 'bg-[#18181b]' : 'bg-[#6e6e73]';
  const barSoft = active ? 'bg-[#18181b]/28' : 'bg-[#6e6e73]/28';

  if (id === 'hairline-rows') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex h-[18px] w-[28px] shrink-0 flex-col border-y bg-white ${lineStrong}`}
      >
        <span className={`flex flex-1 items-center justify-between border-b px-[2.5px] ${line}`}>
          <span className={`h-[1.5px] w-[8px] rounded-[0.5px] ${barStrong}`} />
          <span className={`h-[1.5px] w-[4px] rounded-[0.5px] ${barSoft}`} />
        </span>
        <span className={`flex flex-1 items-center justify-between border-b px-[2.5px] ${line}`}>
          <span className={`h-[1.5px] w-[11px] rounded-[0.5px] ${barSoft}`} />
          <span className={`h-[1.5px] w-[4px] rounded-[0.5px] ${barSoft}`} />
        </span>
        <span className="flex flex-1 items-center justify-between px-[2.5px]">
          <span className={`h-[1.5px] w-[7px] rounded-[0.5px] ${barSoft}`} />
          <span className={`h-[1.5px] w-[4px] rounded-[0.5px] ${barSoft}`} />
        </span>
      </span>
    );
  }

  if (id === 'zebra-striped') {
    const band = active ? 'bg-[#dcdcd6]' : 'bg-[#e6e6e1]';
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-[18px] w-[28px] shrink-0 flex-col overflow-hidden rounded-[2px] border border-[#d4d4d0] bg-white"
      >
        <span className={`flex flex-1 items-center px-[2.5px] ${band}`}>
          <span className={`h-[1.5px] w-[10px] rounded-[0.5px] ${barStrong}`} />
        </span>
        <span className="flex flex-1 items-center px-[2.5px] bg-white">
          <span className={`h-[1.5px] w-[13px] rounded-[0.5px] ${barSoft}`} />
        </span>
        <span className={`flex flex-1 items-center px-[2.5px] ${band}`}>
          <span className={`h-[1.5px] w-[8px] rounded-[0.5px] ${barSoft}`} />
        </span>
      </span>
    );
  }

  if (id === 'bordered-grid') {
    const gridBg = active ? 'bg-[#18181b]/55' : 'bg-[#a1a1aa]';
    const headerCell = active ? 'bg-[#e4e4df]' : 'bg-[#ededeb]';
    return (
      <span
        aria-hidden="true"
        className={`inline-grid h-[18px] w-[28px] shrink-0 grid-cols-3 grid-rows-3 gap-px overflow-hidden rounded-[1.5px] border p-0 ${gridBg} ${
          active ? 'border-[#18181b]/65' : 'border-[#a1a1aa]'
        }`}
      >
        <span className={headerCell} />
        <span className={headerCell} />
        <span className={headerCell} />
        <span className="bg-white" />
        <span className="bg-white" />
        <span className="bg-white" />
        <span className="bg-white" />
        <span className="bg-white" />
        <span className="bg-white" />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-[18px] w-[28px] shrink-0 flex-col justify-between"
    >
      <span className={`flex h-[4.5px] w-full items-center justify-between rounded-[1.5px] border bg-white px-[2.5px] ${line}`}>
        <span className={`h-[1.5px] w-[9px] rounded-[0.5px] ${barStrong}`} />
        <span className={`h-[1.5px] w-[3px] rounded-[0.5px] ${barSoft}`} />
      </span>
      <span className={`flex h-[4.5px] w-full items-center justify-between rounded-[1.5px] border bg-white px-[2.5px] ${line}`}>
        <span className={`h-[1.5px] w-[11px] rounded-[0.5px] ${barSoft}`} />
        <span className={`h-[1.5px] w-[3px] rounded-[0.5px] ${barSoft}`} />
      </span>
      <span className={`flex h-[4.5px] w-full items-center justify-between rounded-[1.5px] border bg-white px-[2.5px] ${line}`}>
        <span className={`h-[1.5px] w-[7px] rounded-[0.5px] ${barSoft}`} />
        <span className={`h-[1.5px] w-[3px] rounded-[0.5px] ${barSoft}`} />
      </span>
    </span>
  );
}

function getInitialIsDesktop(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

export function SidebarControls({
  config,
  activeKit,
  activeTemplate,
  isDirty,
  onChange,
  onSelectTemplate,
  onSelectKit,
  savedTastes,
  onSavePreset,
  onLoadSavedPreset,
  onDeleteSavedPreset,
  onReset,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onOpenExport,
  onOpenCssImport,
  onGoKits,
  desktopVisible = true,
  mobileOpen,
  onCloseMobile,
}: SidebarControlsProps) {
  const [tab, setTab] = useState<PanelTab>('style');
  const [kitPopoverOpen, setKitPopoverOpen] = useState(false);
  const [presetNameDraft, setPresetNameDraft] = useState('');
  const [addonPopoverOpen, setAddonPopoverOpen] = useState(false);
  const [fineTuneOpen, setFineTuneOpen] = useState(false);
  const [customStyleOpen, setCustomStyleOpen] = useState(false);
  const [customBanDraft, setCustomBanDraft] = useState('');
  const [hexDrafts, setHexDrafts] = useState<Partial<Record<keyof ColorTokens, string>>>({});
  const [isDesktop, setIsDesktop] = useState<boolean>(getInitialIsDesktop);

  const kitPopoverRef = useRef<HTMLDivElement | null>(null);
  const addonPopoverRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const prevMobileOpenRef = useRef(false);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [tab]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChangeMq = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      if (e.matches) onCloseMobile();
    };
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChangeMq);
    return () => mq.removeEventListener('change', onChangeMq);
  }, [onCloseMobile]);

  useEffect(() => {
    if (mobileOpen && !prevMobileOpenRef.current) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
    } else if (!mobileOpen && prevMobileOpenRef.current && prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
    prevMobileOpenRef.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    if (!kitPopoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (kitPopoverRef.current && !kitPopoverRef.current.contains(e.target as Node)) {
        setKitPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setKitPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [kitPopoverOpen]);

  useEffect(() => {
    if (!addonPopoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (addonPopoverRef.current && !addonPopoverRef.current.contains(e.target as Node)) {
        setAddonPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setAddonPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [addonPopoverOpen]);

  useEffect(() => {
    setFineTuneOpen(false);
    setHexDrafts({});
  }, [config.activeKitSlug, config.importedMode]);

  useEffect(() => {
    setHexDrafts({});
  }, [config.previewMode, config.paletteId]);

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

  const selectBuiltInPalette = (paletteId: string) => {
    const palette = COLOR_PALETTES.find((p) => p.id === paletteId);
    if (!palette) return;
    setFineTuneOpen(false);
    onChange((prev) => ({
      ...prev,
      paletteId: palette.id,
      importedMode: false,
      colors: structuredClone(palette.colors),
    }));
  };

  const handleSelectLook = (look: LookPreset) => {
    const palette = getColorPalette(look.paletteId);
    setFineTuneOpen(false);
    onChange((prev) => ({
      ...prev,
      theme: look.theme,
      paletteId: palette.id,
      colors: structuredClone(palette.colors),
      fontPairing: look.fontPairing,
      previewMode: look.polarity,
      card: look.card,
      control: look.control,
      importedMode: false,
    }));
  };

  const clearImportedMode = () => {
    const fallback = COLOR_PALETTES.find((p) => p.id === config.paletteId) ?? COLOR_PALETTES[0];
    setFineTuneOpen(false);
    onChange((prev) => ({
      ...prev,
      importedMode: false,
      paletteId: fallback.id,
      colors: structuredClone(fallback.colors),
    }));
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

  const commitHexToken = (key: keyof ColorTokens, rawValue: string) => {
    const normalized = normalizeHex(rawValue);
    if (!normalized) {
      setHexDrafts((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      return;
    }
    onChange((prev) => ({
      ...prev,
      colors: {
        ...prev.colors,
        [prev.previewMode]: {
          ...prev.colors[prev.previewMode],
          [key]: normalized,
        },
      },
    }));
    setHexDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleAddCustomBan = () => {
    const clean = sanitizeCustomRule(customBanDraft, MAX_CUSTOM_BAN_LENGTH);
    if (!clean) return;
    onChange((prev) => {
      if (prev.customBans.length >= MAX_CUSTOM_BANS) return prev;
      if (prev.customBans.some((b) => b.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, customBans: [...prev.customBans, clean] };
    });
    setCustomBanDraft('');
  };

  const handleRemoveCustomBan = (index: number) => {
    onChange((prev) => ({
      ...prev,
      customBans: prev.customBans.filter((_, i) => i !== index),
    }));
  };

  const modeColors = config.colors[config.previewMode];
  const activeAccent = modeColors.accent.toUpperCase();
  const activeSwatch = ACCENT_SWATCHES.find(
    (sw) => (config.previewMode === 'light' ? sw.light : sw.dark).toUpperCase() === activeAccent
  );
  const activeAddon = getDomainAddon(config.activeAddonSlug);
  const defaultRules = ANTI_TASTE_RULES.filter((r) => r.defaultEnabled);
  const optionalRules = ANTI_TASTE_RULES.filter((r) => !r.defaultEnabled);
  const compactIconActive = config.sidebar === 'compact-icon';

  if (isDesktop && !desktopVisible) {
    return null;
  }

  return (
    <>
      {mobileOpen && !isDesktop && (
        <div
          className="fixed inset-0 z-40 touch-none bg-black/25 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Design controls"
        inert={!isDesktop && !mobileOpen}
        className={`drawer-slide fixed inset-y-0 right-0 z-50 flex h-[100dvh] w-[min(324px,calc(100vw-24px))] shrink-0 flex-col border-l border-[#e7e7e4] bg-white max-lg:shadow-[-16px_0_40px_-20px_rgba(24,24,27,0.22)] max-lg:transition-transform max-lg:duration-200 lg:static lg:z-auto lg:h-full lg:w-[296px] xl:w-[316px] lg:translate-x-0 lg:shadow-none lg:transition-none ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="shrink-0 border-b border-[#efefec] px-3.5 pt-2.5 pb-2.5">
          <div className="flex items-center gap-1.5">
            <div ref={kitPopoverRef} className="relative min-w-0 flex-1">
              <button
                type="button"
                aria-expanded={kitPopoverOpen}
                aria-haspopup="menu"
                onClick={() => setKitPopoverOpen((v) => !v)}
                className="pressable flex h-8 w-full items-center justify-between gap-2 rounded-[9px] border border-[#eaeae7] bg-[#f7f7f5] px-2.5 text-left hover:bg-[#f0f0ee] cursor-pointer"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="shrink-0 text-[11px] font-medium text-[#6e6e73]">Kit</span>
                  <span className="truncate text-[13px] font-medium text-[#18181b]">
                    {activeKit ? activeKit.name : 'Custom'}
                  </span>
                  {isDirty && (
                    <span
                      aria-label="Modified from kit"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#18181b]"
                    />
                  )}
                </span>
                <ChevronDown
                  className={`chevron-rot h-3.5 w-3.5 shrink-0 text-[#6e6e73] ${
                    kitPopoverOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {kitPopoverOpen && (
                <div
                  role="menu"
                  aria-label="Switch starter kit"
                  style={{ transformOrigin: 'top center' }}
                  className="popover-enter absolute left-0 top-9 z-30 max-h-[420px] w-[min(264px,calc(100vw-48px))] lg:w-full overflow-y-auto rounded-xl border border-[#e5e5e2] bg-white py-1 shadow-[0_14px_34px_-14px_rgba(24,24,27,0.2)]"
                >
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = presetNameDraft.trim();
                      if (!clean) return;
                      onSavePreset(clean);
                      setPresetNameDraft('');
                    }}
                    className="flex items-center gap-1.5 border-b border-[#efefec] px-2.5 py-2"
                  >
                    <label htmlFor="formue-save-preset-input" className="sr-only">
                      Save current taste locally
                    </label>
                    <input
                      id="formue-save-preset-input"
                      type="text"
                      maxLength={40}
                      value={presetNameDraft}
                      onChange={(e) => setPresetNameDraft(e.target.value)}
                      placeholder="Save current preset…"
                      className="h-7 min-w-0 flex-1 rounded-md border border-[#e5e5e2] bg-[#fafaf9] px-2 text-[12px] text-[#18181b] placeholder:text-[#6e6e73] focus:border-[#18181b] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!presetNameDraft.trim() || savedTastes.length >= MAX_SAVED_TASTES}
                      className="pressable h-7 shrink-0 rounded-md bg-[#18181b] px-2.5 text-[11.5px] font-medium text-white hover:bg-[#27272a] disabled:opacity-40 cursor-pointer"
                    >
                      Save
                    </button>
                  </form>

                  {savedTastes.length > 0 && (
                    <div className="border-b border-[#efefec] py-1">
                      <div className="px-3 py-1 text-[10.5px] font-medium text-[#6e6e73]">
                        Saved on this device ({savedTastes.length}/{MAX_SAVED_TASTES})
                      </div>
                      {savedTastes.map((entry) => {
                        const ec = entry.config.colors[entry.config.previewMode];
                        return (
                          <div
                            key={entry.id}
                            className="flex h-8 items-center justify-between gap-1 px-2 hover:bg-[#f7f7f5]"
                          >
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onLoadSavedPreset(entry);
                                setKitPopoverOpen(false);
                              }}
                              className="flex min-w-0 flex-1 items-center gap-2 px-1 text-left text-[12.5px] text-[#18181b] cursor-pointer"
                            >
                              <span className="inline-flex shrink-0 items-center gap-0.5" aria-hidden="true">
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: ec.bg }}
                                />
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: ec.accent }}
                                />
                              </span>
                              <span className="truncate">{entry.name}</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete saved preset ${entry.name}`}
                              onClick={() => onDeleteSavedPreset(entry.id)}
                              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#6e6e73] hover:bg-[#efefec] hover:text-[#18181b] cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="px-3 pt-1.5 pb-0.5 text-[10.5px] font-medium text-[#6e6e73]">
                    Official starter kits
                  </div>
                  {STARTER_KITS.map((kit) => {
                    const selected = config.activeKitSlug === kit.slug;
                    const kc = kit.config.colors[kit.config.defaultPreviewMode];
                    return (
                      <button
                        key={kit.slug}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectKit(kit);
                          setKitPopoverOpen(false);
                        }}
                        className={`flex h-9 w-full items-center justify-between gap-2 px-3 text-left text-[13px] cursor-pointer ${
                          selected
                            ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                            : 'text-[#18181b] hover:bg-[#f7f7f5]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex shrink-0 items-center gap-0.5" aria-hidden="true">
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: kc.bg }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: kc.text }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: kc.accent }}
                            />
                          </span>
                          <span className="truncate">{kit.name}</span>
                        </span>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" />}
                      </button>
                    );
                  })}

                  <div className="mt-1 border-t border-[#efefec] pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setKitPopoverOpen(false);
                        onGoKits();
                      }}
                      className="flex h-8 w-full items-center justify-between px-3 text-[12px] font-medium text-[#6e6e73] hover:bg-[#f7f7f5] hover:text-[#18181b] cursor-pointer"
                    >
                      <span>Browse all kits</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close panel"
              className="pressable inline-flex lg:hidden h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#eaeae7] bg-white text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-1.5 mb-2 flex h-6 items-center justify-between gap-2 px-0.5">
            <span className="truncate text-[11px] text-[#6e6e73]">
              {isDirty ? 'Modified' : activeKit ? 'Matches kit' : 'Custom setup'}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndo}
                title="Undo (Ctrl+Z)"
                aria-label="Undo change"
                className="pressable inline-flex h-6 w-6 items-center justify-center rounded-[6px] border border-[#eaeae7] bg-white text-[#18181b] hover:bg-[#f5f5f4] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="h-3 w-3" />
              </button>

              <button
                type="button"
                disabled={!canRedo}
                onClick={onRedo}
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo change"
                className="pressable inline-flex h-6 w-6 items-center justify-center rounded-[6px] border border-[#eaeae7] bg-white text-[#18181b] hover:bg-[#f5f5f4] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
              >
                <Redo2 className="h-3 w-3" />
              </button>

              <button
                type="button"
                disabled={!isDirty}
                onClick={onReset}
                title={isDirty ? 'Reset to kit defaults' : 'Matches kit defaults'}
                aria-label="Reset to kit defaults"
                className="pressable inline-flex h-6 items-center gap-1 rounded-[6px] border border-[#eaeae7] bg-white px-2 text-[11px] font-medium text-[#18181b] hover:bg-[#f5f5f4] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Workbench sections"
            className="grid h-8 grid-cols-3 rounded-[9px] bg-[#f2f2f0] p-0.5"
          >
            {(
              [
                { id: 'style', label: 'Style' },
                { id: 'surface', label: 'Surface' },
                { id: 'rules', label: 'Rules' },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              const showRulesDot =
                item.id === 'rules' &&
                (config.customBans.length > 0 || Boolean(config.activeAddonSlug));
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-[7px] text-[12.5px] font-medium cursor-pointer ${
                    active
                      ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                      : 'text-[#6e6e73] hover:text-[#18181b]'
                  }`}
                >
                  <span>{item.label}</span>
                  {showRulesDot && (
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#18181b]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={scrollBodyRef}
          data-testid="sidebar-scroll-body"
          className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3.5"
        >
          {tab === 'surface' && (
            <div className="space-y-5">
              <section>
                <div className="mb-1.5 px-1 text-[12px] font-medium text-[#6e6e73]">Navigation</div>
                <div className="space-y-0.5">
                  {SIDEBAR_PRESETS.map((preset) => {
                    const active = config.sidebar === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, sidebar: preset.id }))}
                        className={`pressable flex h-9 w-full items-center justify-between rounded-lg px-2 text-[13px] cursor-pointer ${
                          active
                            ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                            : 'text-[#18181b] hover:bg-[#f7f7f5]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <NavigationPreview id={preset.id} active={active} />
                          <span className="truncate">{preset.shortLabel}</span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              <hr className="border-[#efefec]" />

              <section>
                <div className="mb-1.5 px-1 text-[12px] font-medium text-[#6e6e73]">Cards</div>
                <div className="space-y-0.5">
                  {CARD_PRESETS.map((preset) => {
                    const active = config.card === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, card: preset.id }))}
                        className={`pressable flex h-9 w-full items-center justify-between rounded-lg px-2 text-[13px] cursor-pointer ${
                          active
                            ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                            : 'text-[#18181b] hover:bg-[#f7f7f5]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <CardPreview id={preset.id} active={active} />
                          <span className="truncate">{preset.shortLabel}</span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              <hr className="border-[#efefec]" />

              <section>
                <div className="mb-1.5 px-1 text-[12px] font-medium text-[#6e6e73]">Tables</div>
                <div className="space-y-0.5">
                  {TABLE_PRESETS.map((preset) => {
                    const active = config.table === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, table: preset.id }))}
                        className={`pressable flex h-9 w-full items-center justify-between rounded-lg px-2 text-[13px] cursor-pointer ${
                          active
                            ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                            : 'text-[#18181b] hover:bg-[#f7f7f5]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <TablePreview id={preset.id} active={active} />
                          <span className="truncate">{preset.shortLabel}</span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              <hr className="border-[#efefec]" />

              <section>
                <div className="mb-1.5 px-1 text-[12px] font-medium text-[#6e6e73]">Density</div>
                <div className="grid grid-cols-3 rounded-[9px] bg-[#f2f2f0] p-0.5">
                  {DENSITY_PRESETS.map((d) => {
                    const active = config.density === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, density: d.id }))}
                        className={`rounded-[7px] py-1.5 text-[12px] font-medium cursor-pointer ${
                          active
                            ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                            : 'text-[#6e6e73] hover:text-[#18181b]'
                        }`}
                      >
                        {d.name}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <div className="mb-1.5 px-1 text-[12px] font-medium text-[#6e6e73]">Corners</div>
                <div className="grid grid-cols-4 rounded-[9px] bg-[#f2f2f0] p-0.5">
                  {CONTROL_PRESETS.map((c) => {
                    const active = config.control === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, control: c.id }))}
                        className={`rounded-[7px] py-1.5 text-[11.5px] font-medium cursor-pointer ${
                          active
                            ? 'bg-white text-[#18181b] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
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

          {tab === 'style' && (
            <div className="space-y-4">
              <PageTemplateStrip
                activeTemplate={activeTemplate}
                colors={modeColors}
                onSelectTemplate={onSelectTemplate}
              />

              <hr className="border-[#efefec]" />

              <LookGalleryGrid config={config} onSelectLook={handleSelectLook} />

              <hr className="border-[#efefec]" />

              <section>
                <button
                  type="button"
                  aria-expanded={customStyleOpen}
                  data-testid="customize-style-toggle"
                  onClick={() => setCustomStyleOpen((v) => !v)}
                  className="pressable flex h-[34px] w-full items-center justify-between rounded-lg px-1.5 text-[12.5px] font-medium text-[#18181b] hover:bg-[#f7f7f5] cursor-pointer"
                >
                  <span>Customize style</span>
                  <ChevronDown
                    className={`chevron-rot h-3.5 w-3.5 text-[#6e6e73] ${
                      customStyleOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {customStyleOpen && (
                  <div className="disclosure-enter mt-3 space-y-5">
                    <section>
                      <div className="mb-1.5 px-1 text-[12px] font-medium text-[#6e6e73]">Theme</div>
                      <div className="grid grid-cols-2 gap-1">
                        {THEME_PRESETS.map((preset) => {
                          const active = (config.theme ?? 'minimalist') === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              title={preset.name}
                              aria-pressed={active}
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  theme: preset.id,
                                  card: preset.defaultCard,
                                  control: preset.defaultControl,
                                }))
                              }
                              className={`pressable flex h-8 items-center gap-1.5 rounded-lg border px-1.5 text-left text-[12px] cursor-pointer ${
                                active
                                  ? 'border-[#18181b]/25 bg-[#f0f0ee] font-medium text-[#18181b]'
                                  : 'border-transparent text-[#18181b] hover:bg-[#f7f7f5]'
                              }`}
                            >
                              <ThemePreview id={preset.id} active={active} />
                              <span className="truncate">{preset.shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    <hr className="border-[#efefec]" />

                    <section>
                      <div className="mb-1.5 px-1 text-[12px] font-medium text-[#6e6e73]">Typography</div>
                      <div className="space-y-0.5">
                        {FONT_PAIRINGS.map((fp) => {
                          const active = config.fontPairing === fp.id;
                          return (
                            <button
                              key={fp.id}
                              type="button"
                              onClick={() => onChange((prev) => ({ ...prev, fontPairing: fp.id }))}
                              className={`pressable flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left cursor-pointer ${
                                active
                                  ? 'bg-[#f0f0ee] text-[#18181b]'
                                  : 'text-[#18181b] hover:bg-[#f7f7f5]'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border text-[13px] leading-none ${
                                    active
                                      ? 'border-[#18181b]/20 bg-white text-[#18181b]'
                                      : 'border-[#eaeae7] bg-[#f7f7f5] text-[#18181b]'
                                  }`}
                                  style={{ fontFamily: fp.headingCss, letterSpacing: fp.headingTracking }}
                                >
                                  Aa
                                </span>
                                <div className="min-w-0">
                                  <div
                                    className="truncate text-[13.5px] font-medium leading-tight"
                                    style={{ fontFamily: fp.headingCss, letterSpacing: fp.headingTracking }}
                                  >
                                    {fp.headingFont}
                                  </div>
                                  <div className="mt-0.5 truncate text-[10.5px] text-[#6e6e73]">
                                    {fp.bodyFont} · {fp.monoFont}
                                  </div>
                                </div>
                              </div>
                              {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" />}
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    <hr className="border-[#efefec]" />

                    <section>
                      <div className="mb-1.5 flex items-center justify-between px-1">
                        <span className="text-[12px] font-medium text-[#6e6e73]">Palette</span>
                        <span className="font-code text-[11px] text-[#6e6e73]">
                          {config.previewMode === 'light' ? 'Light' : 'Dark'}
                        </span>
                      </div>

                      {config.importedMode && (
                        <div className="mb-1.5 flex h-8 items-center justify-between rounded-lg border border-[#eaeae7] bg-[#f5f5f4] px-2.5 text-[12px]">
                          <span className="truncate font-medium text-[#18181b]">
                            Imported · globals.css
                          </span>
                          <button
                            type="button"
                            onClick={clearImportedMode}
                            className="shrink-0 pl-2 text-[11.5px] font-medium text-[#6e6e73] hover:text-[#18181b] cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      )}

                      <div className="space-y-0.5">
                        {COLOR_PALETTES.map((pal) => {
                          const active = !config.importedMode && config.paletteId === pal.id;
                          const pc = pal.colors[config.previewMode];
                          return (
                            <button
                              key={pal.id}
                              type="button"
                              onClick={() => selectBuiltInPalette(pal.id)}
                              className={`pressable flex h-[34px] w-full items-center justify-between gap-2 rounded-lg px-2 text-[13px] cursor-pointer ${
                                active
                                  ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                                  : 'text-[#18181b] hover:bg-[#f7f7f5]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span className="inline-flex shrink-0 items-center gap-0.5" aria-hidden="true">
                                  <span
                                    className="h-3 w-3 rounded-full border border-[#18181b]/15"
                                    style={{ backgroundColor: pc.bg }}
                                  />
                                  <span
                                    className="h-3 w-3 rounded-full border border-[#18181b]/15"
                                    style={{ backgroundColor: pc.text }}
                                  />
                                  <span
                                    className="h-3 w-3 rounded-full border border-[#18181b]/15"
                                    style={{ backgroundColor: pc.accent }}
                                  />
                                </span>
                                <span className="truncate">{pal.name}</span>
                              </span>
                              {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" />}
                            </button>
                          );
                        })}
                      </div>

                      {config.importedMode ? (
                        <p className="mt-2 px-1 text-[11px] text-[#6e6e73]">
                          Colors locked to imported globals.css
                        </p>
                      ) : (
                        <div className="mt-2.5 px-1">
                          <div className="mb-1.5 flex items-center justify-between">
                            <span className="text-[12px] font-medium text-[#6e6e73]">Accent</span>
                            <span className="text-[11px] text-[#6e6e73]">
                              {activeSwatch ? activeSwatch.name : activeAccent}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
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
                                  className="pressable inline-flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
                                >
                                  <span
                                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                                      active
                                        ? 'border-[#18181b] ring-2 ring-[#18181b]/20'
                                        : 'border-[#18181b]/15'
                                    }`}
                                    style={{ backgroundColor: hex }}
                                  >
                                    {active && (
                                      <Check
                                        className={`h-2.5 w-2.5 stroke-[3] ${
                                          config.previewMode === 'dark'
                                            ? 'text-[#18181b]'
                                            : 'text-white'
                                        }`}
                                      />
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </section>

                    <hr className="border-[#efefec]" />

                    <section className="space-y-1">
                      {!config.importedMode && (
                        <div>
                          <button
                            type="button"
                            aria-expanded={fineTuneOpen}
                            onClick={() => setFineTuneOpen((v) => !v)}
                            className="pressable flex h-[34px] w-full items-center justify-between rounded-lg px-2 text-[13px] font-medium text-[#18181b] hover:bg-[#f7f7f5] cursor-pointer"
                          >
                            <span>Fine-tune tokens</span>
                            <ChevronDown
                              className={`chevron-rot h-3.5 w-3.5 text-[#6e6e73] ${
                                fineTuneOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {fineTuneOpen && (
                            <div className="disclosure-enter mt-1 space-y-1 px-1 pb-1">
                              <div className="text-[11px] text-[#6e6e73]">
                                Editing {config.previewMode === 'light' ? 'Light' : 'Dark'} mode
                              </div>
                              {FINE_TUNE_FIELDS.map(({ key, label }) => {
                                const currentHex = modeColors[key].toUpperCase();
                                const draft = hexDrafts[key] ?? currentHex;
                                const ratio =
                                  key === 'text' || key === 'accent'
                                    ? contrastRatio(currentHex, modeColors.surface)
                                    : null;
                                const minRequired = key === 'text' ? 4.5 : 3.0;
                                return (
                                  <div key={key} className="flex h-8 items-center justify-between gap-2">
                                    <label
                                      htmlFor={`formue-token-${key}`}
                                      className="flex min-w-0 items-center gap-2 text-[12px] text-[#18181b]"
                                    >
                                      <span
                                        className="h-4 w-4 shrink-0 rounded-[4px] border border-black/15"
                                        style={{ backgroundColor: currentHex }}
                                      />
                                      <span>{label}</span>
                                      {ratio !== null && (
                                        <span
                                          className={`font-code text-[10.5px] ${
                                            ratio >= minRequired ? 'text-[#6e6e73]' : 'text-[#b45309]'
                                          }`}
                                        >
                                          {ratio.toFixed(1)}:1
                                        </span>
                                      )}
                                    </label>
                                    <input
                                      id={`formue-token-${key}`}
                                      type="text"
                                      value={draft}
                                      maxLength={7}
                                      spellCheck={false}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setHexDrafts((prev) => ({ ...prev, [key]: val }));
                                        if (normalizeHex(val)) {
                                          commitHexToken(key, val);
                                        }
                                      }}
                                      onBlur={() => commitHexToken(key, draft)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') commitHexToken(key, draft);
                                      }}
                                      className="font-code h-7 w-[86px] rounded-md border border-[#e5e5e2] bg-[#fafaf9] px-2 text-[11.5px] text-[#18181b] focus:border-[#18181b] focus:bg-white focus:outline-none"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={onOpenCssImport}
                        className="pressable flex h-[34px] w-full items-center gap-2 rounded-lg px-2 text-[13px] font-medium text-[#18181b] hover:bg-[#f7f7f5] cursor-pointer"
                      >
                        <FileCode2 className="h-3.5 w-3.5 text-[#6e6e73]" />
                        <span>Import globals.css…</span>
                      </button>
                    </section>
                  </div>
                )}
              </section>
            </div>
          )}

          {tab === 'rules' && (
            <div className="space-y-5">
              <section>
                <div className="mb-1.5 flex items-center justify-between px-1">
                  <span className="text-[12px] font-medium text-[#6e6e73]">Anti-Taste bans</span>
                  <span className="font-code text-[11px] text-[#6e6e73]">
                    {config.bannedRuleIds.length} / {ANTI_TASTE_RULES.length}
                  </span>
                </div>

                <div className="space-y-0.5">
                  {defaultRules.map((rule) => {
                    const enabled = config.bannedRuleIds.includes(rule.id);
                    return (
                      <button
                        key={rule.id}
                        type="button"
                        onClick={() => toggleBan(rule.id)}
                        className="pressable flex min-h-[34px] w-full items-center justify-between gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] hover:bg-[#f7f7f5] cursor-pointer"
                      >
                        <span className={enabled ? 'font-medium text-[#18181b]' : 'text-[#6e6e73]'}>
                          {rule.label}
                        </span>
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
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

                <div className="mt-3 mb-1 px-1 text-[11px] font-medium text-[#6e6e73]">
                  Optional
                </div>
                <div className="space-y-0.5">
                  {optionalRules.map((rule) => {
                    const enabled = config.bannedRuleIds.includes(rule.id);
                    const isPaused = rule.id === 'no-unlabeled-icons' && compactIconActive;
                    return (
                      <div key={rule.id} className={isPaused ? 'opacity-65' : ''}>
                        <button
                          type="button"
                          aria-describedby={isPaused ? 'formue-compact-icon-note' : undefined}
                          onClick={() => toggleBan(rule.id)}
                          className="pressable flex min-h-[34px] w-full items-center justify-between gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] hover:bg-[#f7f7f5] cursor-pointer"
                        >
                          <span
                            className={
                              enabled && !isPaused ? 'font-medium text-[#18181b]' : 'text-[#6e6e73]'
                            }
                          >
                            {rule.label}
                          </span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                              enabled
                                ? 'border-[#18181b] bg-[#18181b] text-white'
                                : 'border-[#d4d4d0] bg-white'
                            }`}
                          >
                            {enabled && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                        </button>
                        {isPaused && (
                          <div
                            id="formue-compact-icon-note"
                            className="px-2 pb-1 text-[11px] text-[#6e6e73]"
                          >
                            Paused for compact icon rail
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <hr className="border-[#efefec]" />

              <section>
                <div className="mb-1.5 flex items-center justify-between px-1">
                  <span className="text-[12px] font-medium text-[#6e6e73]">Custom bans</span>
                  <span className="font-code text-[11px] text-[#6e6e73]">
                    {config.customBans.length} / {MAX_CUSTOM_BANS} · local
                  </span>
                </div>

                {config.customBans.length > 0 && (
                  <ul className="mb-2 space-y-0.5">
                    {config.customBans.map((ban, idx) => (
                      <li
                        key={`${ban}-${idx}`}
                        className="flex min-h-[30px] items-center justify-between gap-1 rounded-lg pl-2 pr-0.5 text-[12.5px] text-[#18181b]"
                      >
                        <span className="truncate">{ban}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomBan(idx)}
                          aria-label={`Remove custom ban: ${ban}`}
                          className="pressable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#6e6e73] hover:bg-[#f2f2f0] hover:text-[#18181b] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {config.customBans.length < MAX_CUSTOM_BANS && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAddCustomBan();
                    }}
                  >
                    <label htmlFor="formue-custom-ban-input" className="sr-only">
                      Add local custom ban
                    </label>
                    <input
                      id="formue-custom-ban-input"
                      type="text"
                      value={customBanDraft}
                      maxLength={MAX_CUSTOM_BAN_LENGTH}
                      onChange={(e) => setCustomBanDraft(e.target.value)}
                      placeholder="Add local rule… (Enter)"
                      className="h-[34px] w-full rounded-lg border border-[#e5e5e2] bg-[#fafaf9] px-2.5 text-[12.5px] text-[#18181b] placeholder:text-[#6e6e73] focus:border-[#18181b] focus:bg-white focus:outline-none"
                    />
                  </form>
                )}
              </section>

              <hr className="border-[#efefec]" />

              <section ref={addonPopoverRef} className="relative">
                <div className="mb-1.5 flex items-center justify-between px-1">
                  <span className="text-[12px] font-medium text-[#6e6e73]">Domain add-on</span>
                  <span className="font-code text-[11px] text-[#6e6e73]">
                    {activeAddon ? `${activeAddon.rules.length} rules` : 'optional'}
                  </span>
                </div>

                <button
                  type="button"
                  data-testid="addon-picker-trigger"
                  aria-expanded={addonPopoverOpen}
                  aria-haspopup="menu"
                  onClick={() => setAddonPopoverOpen((v) => !v)}
                  className="pressable flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-[#eaeae7] bg-[#f7f7f5] px-2.5 text-left text-[13px] hover:bg-[#f0f0ee] cursor-pointer"
                >
                  <span className="truncate font-medium text-[#18181b]">
                    {activeAddon ? activeAddon.name : 'None'}
                  </span>
                  <ChevronDown
                    className={`chevron-rot h-3.5 w-3.5 shrink-0 text-[#6e6e73] ${
                      addonPopoverOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {addonPopoverOpen && (
                  <div
                    role="menu"
                    aria-label="Select domain add-on"
                    style={{ transformOrigin: 'bottom right' }}
                    className="popover-enter absolute bottom-11 right-0 z-30 w-full overflow-hidden rounded-xl border border-[#e5e5e2] bg-white py-1 shadow-[0_14px_34px_-14px_rgba(24,24,27,0.2)]"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onChange((prev) => ({ ...prev, activeAddonSlug: null }));
                        setAddonPopoverOpen(false);
                      }}
                      className={`flex h-9 w-full items-center justify-between px-3 text-left text-[13px] cursor-pointer ${
                        !activeAddon
                          ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                          : 'text-[#18181b] hover:bg-[#f7f7f5]'
                      }`}
                    >
                      <span>None</span>
                      {!activeAddon && <Check className="h-3.5 w-3.5 text-[#18181b]" />}
                    </button>

                    {DOMAIN_ADDONS.map((addon) => {
                      const selected = activeAddon?.slug === addon.slug;
                      return (
                        <button
                          key={addon.slug}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onChange((prev) => ({ ...prev, activeAddonSlug: addon.slug }));
                            setAddonPopoverOpen(false);
                          }}
                          className={`flex min-h-[38px] w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-[12.5px] cursor-pointer ${
                            selected
                              ? 'bg-[#f0f0ee] font-medium text-[#18181b]'
                              : 'text-[#18181b] hover:bg-[#f7f7f5]'
                          }`}
                        >
                          <span className="truncate">{addon.name}</span>
                          {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-[#efefec] px-3.5 py-2.5">
          <button
            type="button"
            onClick={onOpenExport}
            title="Export SKILL.md (Ctrl+E)"
            className="group pressable relative flex h-9 w-full items-center justify-between rounded-xl bg-[#18181b] px-3.5 text-[13px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
          >
            <span>Export SKILL.md</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full right-0 z-40 mb-1.5 whitespace-nowrap rounded-md bg-[#18181b] px-2 py-1 font-code text-[10.5px] font-medium text-white opacity-0 shadow-[0_6px_16px_-6px_rgba(24,24,27,0.35)] transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              Ctrl+E
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
