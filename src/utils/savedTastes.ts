import type { TasteConfig } from '../presets';
import { sanitizeCustomRule } from '../core/schema';

const STORAGE_KEY = 'formue:savedTastes.v1';
export const MAX_SAVED_TASTES = 12;

export interface SavedTasteEntry {
  id: string;
  name: string;
  savedAt: number;
  config: TasteConfig;
}

export function loadSavedTastes(): SavedTasteEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedTasteEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.savedAt === 'number' &&
          Boolean(item.config) &&
          typeof item.config === 'object'
      )
      .slice(0, MAX_SAVED_TASTES);
  } catch {
    return [];
  }
}

function persistSavedTastes(entries: SavedTasteEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (entries.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_SAVED_TASTES)));
    }
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function saveTastePreset(
  rawName: string,
  config: TasteConfig,
  existing: SavedTasteEntry[]
): SavedTasteEntry[] {
  const cleanName = sanitizeCustomRule(rawName, 40) || 'Saved Taste';
  const id = `saved-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const entry: SavedTasteEntry = {
    id,
    name: cleanName,
    savedAt: Date.now(),
    config: structuredClone(config),
  };
  const next = [entry, ...existing.filter((e) => e.name.toLowerCase() !== cleanName.toLowerCase())].slice(
    0,
    MAX_SAVED_TASTES
  );
  persistSavedTastes(next);
  return next;
}

export function deleteSavedTaste(id: string, existing: SavedTasteEntry[]): SavedTasteEntry[] {
  const next = existing.filter((e) => e.id !== id);
  persistSavedTastes(next);
  return next;
}
