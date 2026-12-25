import type { DomainSkillAddonV1, TasteKitV1 } from '../core/schema';
import type { DemoUser } from '../components/AppHeader';

export const IS_V2_API_ENABLED = import.meta.env.VITE_API_ENABLED === 'true';

const PENDING_SUBMIT_KEY = 'formue.pendingSubmit.v1';

export interface LiveUser extends DemoUser {
  githubId?: number;
  ghCreatedAt?: number;
  isLiveSession?: boolean;
}

export interface CommunityKitItem {
  kit: TasteKitV1;
  tier: 'official' | 'curated' | 'community';
  status: 'published' | 'quarantined' | 'unpublished';
  version: number;
  createdAt: number;
  updatedAt: number;
}

export function stashPendingSubmitToken(encodedToken: string): void {
  try {
    if (encodedToken && encodedToken.length <= 2048) {
      window.sessionStorage.setItem(PENDING_SUBMIT_KEY, encodedToken);
    }
  } catch {
    // Ignore restricted sessionStorage environments
  }
}

export function consumePendingSubmitToken(): string | null {
  try {
    const val = window.sessionStorage.getItem(PENDING_SUBMIT_KEY);
    if (val) {
      window.sessionStorage.removeItem(PENDING_SUBMIT_KEY);
      return val;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function startGithubLogin(returnHash: '#/submit' | '#/account' = '#/account', pendingToken?: string): void {
  if (!IS_V2_API_ENABLED) return;
  if (pendingToken) {
    stashPendingSubmitToken(pendingToken);
  }
  const url = `/api/auth/github?returnTo=${encodeURIComponent(returnHash)}`;
  window.location.assign(url);
}

export async function fetchCurrentUser(): Promise<LiveUser | null> {
  if (!IS_V2_API_ENABLED) return null;
  try {
    const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      authenticated?: boolean;
      user?: { githubId: number; handle: string; initial: string; ghCreatedAt: number } | null;
    };
    if (!data.authenticated || !data.user) return null;
    return {
      handle: data.user.handle,
      initial: data.user.initial,
      githubId: data.user.githubId,
      ghCreatedAt: data.user.ghCreatedAt,
      isLiveSession: true,
    };
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<boolean> {
  if (!IS_V2_API_ENABLED) return true;
  const res = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  return res.ok;
}

export async function deleteCurrentAccount(): Promise<{ ok: boolean; error?: string }> {
  if (!IS_V2_API_ENABLED) return { ok: true };
  const res = await fetch('/api/auth/me', {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (res.ok) return { ok: true };
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  return { ok: false, error: data.error || 'Failed to delete account' };
}

export async function fetchCommunityKits(): Promise<CommunityKitItem[]> {
  if (!IS_V2_API_ENABLED) return [];
  try {
    const res = await fetch('/api/kits?tier=community', { credentials: 'same-origin' });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: CommunityKitItem[] };
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function fetchMyKits(): Promise<CommunityKitItem[]> {
  if (!IS_V2_API_ENABLED) return [];
  try {
    const res = await fetch('/api/me/kits', { credentials: 'same-origin' });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: CommunityKitItem[] };
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function submitCommunityKit(
  kit: TasteKitV1,
  turnstileToken?: string
): Promise<{ ok: boolean; item?: CommunityKitItem; error?: string }> {
  if (!IS_V2_API_ENABLED) {
    return { ok: false, error: 'Live V2 API is not enabled in static mode' };
  }
  const res = await fetch('/api/submit', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kit, turnstileToken }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    details?: string[];
  } & Partial<CommunityKitItem>;
  if (!res.ok) {
    const detail = data.details?.[0] ? ` (${data.details[0]})` : '';
    return { ok: false, error: `${data.error || 'Submission failed'}${detail}` };
  }
  return { ok: true, item: data as CommunityKitItem };
}

export async function unpublishCommunityKit(
  slug: string
): Promise<{ ok: boolean; error?: string }> {
  if (!IS_V2_API_ENABLED) return { ok: true };
  const res = await fetch(`/api/kits/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (res.ok) return { ok: true };
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  return { ok: false, error: data.error || 'Failed to unpublish kit' };
}

export async function reportCommunityKit(
  slug: string,
  reason: 'impersonation' | 'spam' | 'broken_contrast' | 'inappropriate'
): Promise<{ ok: boolean; error?: string }> {
  if (!IS_V2_API_ENABLED) return { ok: false, error: 'Live API unavailable' };
  const res = await fetch(`/api/kits/${encodeURIComponent(slug)}/report`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  if (res.ok) return { ok: true };
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  return { ok: false, error: data.error || 'Report failed' };
}

export async function fetchKitBySlug(slug: string): Promise<CommunityKitItem | null> {
  if (!IS_V2_API_ENABLED) return null;
  try {
    const res = await fetch(`/api/kits/${encodeURIComponent(slug)}`, {
      credentials: 'same-origin',
    });
    if (!res.ok) return null;
    return (await res.json()) as CommunityKitItem;
  } catch {
    return null;
  }
}

export async function fetchCreatorProfile(
  handle: string
): Promise<{ handle: string; initial: string; items: CommunityKitItem[] } | null> {
  if (!IS_V2_API_ENABLED) return null;
  try {
    const res = await fetch(`/api/users/${encodeURIComponent(handle)}`, {
      credentials: 'same-origin',
    });
    if (!res.ok) return null;
    return (await res.json()) as { handle: string; initial: string; items: CommunityKitItem[] };
  } catch {
    return null;
  }
}

export async function submitDomainAddon(
  addon: DomainSkillAddonV1,
  turnstileToken?: string
): Promise<{ ok: boolean; prUrl?: string | null; message?: string; error?: string }> {
  if (!IS_V2_API_ENABLED) {
    return { ok: false, error: 'Live V2 API is not enabled in static mode' };
  }
  const res = await fetch('/api/addons/submit', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ addon, turnstileToken }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    prUrl?: string | null;
    message?: string;
    error?: string;
    details?: string[];
  };
  if (!res.ok) {
    const detail = data.details?.[0] ? ` (${data.details[0]})` : '';
    return { ok: false, error: `${data.error || 'Add-on submission failed'}${detail}` };
  }
  return { ok: true, prUrl: data.prUrl, message: data.message };
}
