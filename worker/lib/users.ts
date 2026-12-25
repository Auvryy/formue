import { GITHUB_USERNAME_REGEX, type TasteKitV1 } from '../../src/core/schema';
import type { WorkerEnv } from '../types';
import { jsonResponse } from './security';

interface UserKitRow {
  slug: string;
  author_handle: string;
  tier: 'official' | 'curated' | 'community';
  status: 'published' | 'quarantined' | 'unpublished';
  version: number;
  payload_json: string;
  created_at: number;
  updated_at: number;
}

export async function handleGetUserProfile(handle: string, env: WorkerEnv): Promise<Response> {
  const cleanHandle = handle.trim();
  if (!GITHUB_USERNAME_REGEX.test(cleanHandle)) {
    return jsonResponse({ error: 'Invalid contributor handle' }, 400, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  const rows = await env.DB.prepare(
    `SELECT slug, author_handle, tier, status, version, payload_json, created_at, updated_at
     FROM kits
     WHERE status = 'published' AND lower(author_handle) = lower(?)
     ORDER BY created_at DESC`
  )
    .bind(cleanHandle)
    .all<UserKitRow>();

  const userRow = await env.DB.prepare(
    `SELECT handle, created_at FROM users WHERE lower(handle) = lower(?)`
  )
    .bind(cleanHandle)
    .first<{ handle: string; created_at: number }>();

  if (!userRow && rows.results.length === 0) {
    return jsonResponse({ error: 'Contributor not found' }, 404, {
      'Cache-Control': 'public, s-maxage=60',
    });
  }

  const canonicalHandle = userRow?.handle ?? rows.results[0].author_handle;
  const items = rows.results.map((row) => ({
    kit: JSON.parse(row.payload_json) as TasteKitV1,
    tier: row.tier,
    status: row.status,
    version: row.version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  return jsonResponse(
    {
      handle: canonicalHandle,
      initial: canonicalHandle.charAt(0).toUpperCase(),
      items,
    },
    200,
    {
      'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
    }
  );
}
