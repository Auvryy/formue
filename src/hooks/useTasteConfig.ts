import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getBlockVariant,
  isSingleActiveSlot,
  DEFAULT_CONFIG,
  type TasteConfig,
} from '../presets';
import { formatHashRoute, parseHashRoute } from '../core/routeCodec';
import {
  getEffectiveBannedRuleIds,
  kitToTasteConfig,
  MAX_SELECTED_BLOCKS,
  sanitizeCustomBans,
  sanitizeSelectedBlocks,
  type TasteKitV1,
} from '../core/schema';
import { decodeTasteToken, encodeTasteToken } from '../core/urlCodec';
import { getDomainAddon } from '../registry/loadAddons';
import { getStarterKit, STARTER_KITS } from '../registry/loadKits';

const LOCAL_CUSTOM_BANS_KEY = 'formue:customBans';

function readLocalCustomBans(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_CUSTOM_BANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeCustomBans(parsed) : [];
  } catch {
    return [];
  }
}

function writeLocalCustomBans(bans: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (bans.length === 0) {
      window.localStorage.removeItem(LOCAL_CUSTOM_BANS_KEY);
    } else {
      window.localStorage.setItem(LOCAL_CUSTOM_BANS_KEY, JSON.stringify(bans));
    }
  } catch {
    // Storage quota or private mode
  }
}

function getDefaultBaseConfig(): TasteConfig {
  const flagship = getStarterKit('pumice-desk') ?? STARTER_KITS[0] ?? null;
  if (flagship) return kitToTasteConfig(flagship);
  return structuredClone(DEFAULT_CONFIG);
}

function resolveInitialConfig(): TasteConfig {
  const localBans = readLocalCustomBans();
  if (typeof window !== 'undefined') {
    const parsed = parseHashRoute(window.location.hash);
    const validAddon =
      parsed.addonSlug && getDomainAddon(parsed.addonSlug) ? parsed.addonSlug : null;
    if (parsed.token) {
      const decoded = decodeTasteToken(parsed.token);
      if (decoded) {
        return {
          ...decoded,
          customBans: localBans,
          ...(validAddon ? { activeAddonSlug: validAddon } : {}),
        };
      }
    }
    if (parsed.kitSlug) {
      const kit = getStarterKit(parsed.kitSlug);
      if (kit) {
        return {
          ...kitToTasteConfig(kit),
          customBans: localBans,
          activeAddonSlug: validAddon,
        };
      }
    }
    if (validAddon) {
      return { ...getDefaultBaseConfig(), customBans: localBans, activeAddonSlug: validAddon };
    }
  }
  return { ...getDefaultBaseConfig(), customBans: localBans };
}

function configsEqualIgnoringTransient(a: TasteConfig, b: TasteConfig): boolean {
  if (
    a.sidebar !== b.sidebar ||
    a.card !== b.card ||
    a.table !== b.table ||
    a.control !== b.control ||
    a.density !== b.density ||
    a.fontPairing !== b.fontPairing ||
    a.paletteId !== b.paletteId ||
    a.importedMode !== b.importedMode
  ) {
    return false;
  }

  const aBans = [...getEffectiveBannedRuleIds(a)].sort().join(',');
  const bBans = [...getEffectiveBannedRuleIds(b)].sort().join(',');
  if (aBans !== bBans) return false;
  if (a.customBans.length !== b.customBans.length) return false;
  if ((a.activeAddonSlug ?? null) !== (b.activeAddonSlug ?? null)) return false;
  const aBlocks = sanitizeSelectedBlocks(a.selectedBlocks).sort().join(',');
  const bBlocks = sanitizeSelectedBlocks(b.selectedBlocks).sort().join(',');
  if (aBlocks !== bBlocks) return false;

  return (
    JSON.stringify(a.colors.light).toUpperCase() === JSON.stringify(b.colors.light).toUpperCase() &&
    JSON.stringify(a.colors.dark).toUpperCase() === JSON.stringify(b.colors.dark).toUpperCase()
  );
}

export function useTasteConfig(syncToUrl = true) {
  const [history, setHistory] = useState<{
    past: TasteConfig[];
    present: TasteConfig;
    future: TasteConfig[];
  }>(() => ({
    past: [],
    present: resolveInitialConfig(),
    future: [],
  }));

  const config = history.present;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const setConfig = useCallback(
    (updater: TasteConfig | ((prev: TasteConfig) => TasteConfig)) => {
      setHistory((curr) => {
        const next = typeof updater === 'function' ? updater(curr.present) : updater;
        if (next === curr.present) return curr;
        const past = [...curr.past, curr.present].slice(-30);
        return { past, present: next, future: [] };
      });
    },
    []
  );

  const undo = useCallback(() => {
    setHistory((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      return {
        past: curr.past.slice(0, -1),
        present: previous,
        future: [curr.present, ...curr.future].slice(0, 30),
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      return {
        past: [...curr.past, curr.present].slice(-30),
        present: next,
        future: curr.future.slice(1),
      };
    });
  }, []);

  useEffect(() => {
    writeLocalCustomBans(config.customBans);
  }, [config.customBans]);

  useEffect(() => {
    if (!syncToUrl) return;
    const token = encodeTasteToken(config);
    const nextHash = formatHashRoute({ view: 'workbench', token });
    if (nextHash && window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [config, syncToUrl]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed.view !== 'workbench') return;
      const validAddon =
        parsed.addonSlug && getDomainAddon(parsed.addonSlug) ? parsed.addonSlug : null;
      if (parsed.token) {
        const decoded = decodeTasteToken(parsed.token);
        if (decoded) {
          setConfig((prev) => ({
            ...decoded,
            customBans: prev.customBans,
            ...(validAddon ? { activeAddonSlug: validAddon } : {}),
          }));
        }
        return;
      }
      if (parsed.kitSlug) {
        const kit = getStarterKit(parsed.kitSlug);
        if (kit) {
          setConfig((prev) => ({
            ...kitToTasteConfig(kit),
            customBans: prev.customBans,
            activeAddonSlug: validAddon,
          }));
        }
        return;
      }
      if (validAddon) {
        setConfig((prev) => ({ ...prev, activeAddonSlug: validAddon }));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const loadKit = useCallback((kit: TasteKitV1) => {
    setConfig((prev) => ({
      ...kitToTasteConfig(kit),
      customBans: prev.customBans,
    }));
  }, []);

  const applyAddon = useCallback((addonSlug: string | null) => {
    const valid = addonSlug && getDomainAddon(addonSlug) ? addonSlug : null;
    setConfig((prev) => ({ ...prev, activeAddonSlug: valid }));
  }, [setConfig]);

  const toggleBlock = useCallback(
    (blockId: string) => {
      setConfig((prev) => {
        const curr = sanitizeSelectedBlocks(prev.selectedBlocks);
        if (curr.includes(blockId)) {
          return { ...prev, selectedBlocks: curr.filter((id) => id !== blockId) };
        }
        const targetVariant = getBlockVariant(blockId);
        let nextList = curr;
        if (targetVariant && isSingleActiveSlot(targetVariant.category)) {
          nextList = curr.filter((id) => getBlockVariant(id)?.category !== targetVariant.category);
        } else if (curr.length >= MAX_SELECTED_BLOCKS) {
          return prev;
        }
        return { ...prev, selectedBlocks: sanitizeSelectedBlocks([...nextList, blockId]) };
      });
    },
    [setConfig]
  );

  const clearBlocks = useCallback(() => {
    setConfig((prev) => {
      if (!prev.selectedBlocks || prev.selectedBlocks.length === 0) return prev;
      return { ...prev, selectedBlocks: [] };
    });
  }, [setConfig]);

  const activeKit = useMemo(
    () => getStarterKit(config.activeKitSlug),
    [config.activeKitSlug]
  );

  const isDirty = useMemo(() => {
    const baseline = activeKit ? kitToTasteConfig(activeKit) : getDefaultBaseConfig();
    return !configsEqualIgnoringTransient(config, baseline);
  }, [config, activeKit]);

  const resetConfig = useCallback(() => {
    const baseline = activeKit ? kitToTasteConfig(activeKit) : getDefaultBaseConfig();
    setConfig({ ...baseline, customBans: [] });
  }, [activeKit]);

  return {
    config,
    setConfig,
    resetConfig,
    loadKit,
    applyAddon,
    toggleBlock,
    clearBlocks,
    undo,
    redo,
    canUndo,
    canRedo,
    activeKit,
    isDirty,
  };
}
