import type { WorkerEnv } from './types';
import { handleSubmitAddon } from './lib/addons';
import {
  handleDeleteMe,
  handleGetMe,
  handleGithubAuthCallback,
  handleGithubAuthStart,
  handleLogout,
} from './lib/auth';
import {
  handleDeleteKit,
  handleGetKit,
  handleListKits,
  handleListMyKits,
  handlePatchKit,
  handleReportKit,
  handleSubmitKit,
} from './lib/kits';
import { handleKitOgPage, handleKitOgSvg } from './lib/og';
import { buildEdgeCsp, jsonResponse } from './lib/security';
import { handleGetUserProfile } from './lib/users';

function applyEdgeSecurityHeaders(response: Response, pathname: string): Response {
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', buildEdgeCsp(pathname));
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function handleWorkerRequest(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method.toUpperCase();

  let response: Response;

  // Auth endpoints
  if (pathname === '/api/auth/github' && method === 'GET') {
    response = await handleGithubAuthStart(request, env);
  } else if (pathname === '/api/auth/callback' && method === 'GET') {
    response = await handleGithubAuthCallback(request, env);
  } else if (pathname === '/api/auth/me' && method === 'GET') {
    response = await handleGetMe(request, env);
  } else if (pathname === '/api/auth/me' && method === 'DELETE') {
    response = await handleDeleteMe(request, env);
  } else if (pathname === '/api/auth/logout' && method === 'POST') {
    response = await handleLogout(request, env);
  } else if (pathname === '/api/me/kits' && method === 'GET') {
    response = await handleListMyKits(request, env);
  } else if (pathname === '/api/kits' && method === 'GET') {
    response = await handleListKits(request, env);
  } else if (pathname === '/api/submit' && method === 'POST') {
    response = await handleSubmitKit(request, env);
  } else if (pathname === '/api/addons/submit' && method === 'POST') {
    response = await handleSubmitAddon(request, env);
  } else if (pathname.startsWith('/api/users/') && method === 'GET') {
    const handle = decodeURIComponent(pathname.slice('/api/users/'.length));
    response = await handleGetUserProfile(handle, env);
  } else if (pathname.startsWith('/og/') && pathname.endsWith('.svg') && method === 'GET') {
    const slug = decodeURIComponent(pathname.slice('/og/'.length, -'.svg'.length));
    response = await handleKitOgSvg(slug, env);
  } else if (pathname.startsWith('/kits/') && method === 'GET') {
    const slug = decodeURIComponent(pathname.slice('/kits/'.length));
    response = await handleKitOgPage(slug, env);
  } else if (pathname.startsWith('/api/kits/')) {
    const rest = pathname.slice('/api/kits/'.length);
    const reportMatch = /^([^/]+)\/report$/.exec(rest);
    if (reportMatch && method === 'POST') {
      response = await handleReportKit(decodeURIComponent(reportMatch[1]), request, env);
    } else if (!rest.includes('/')) {
      const slug = decodeURIComponent(rest);
      if (method === 'GET') {
        response = await handleGetKit(slug, env);
      } else if (method === 'PATCH') {
        response = await handlePatchKit(slug, request, env);
      } else if (method === 'DELETE') {
        response = await handleDeleteKit(slug, request, env);
      } else {
        response = jsonResponse({ error: 'Method not allowed' }, 405);
      }
    } else {
      response = jsonResponse({ error: 'Not found' }, 404);
    }
  } else if (pathname === '/api/health' && method === 'GET') {
    response = jsonResponse(
      {
        ok: true,
        submissionsPaused: String(env.SUBMISSIONS_PAUSED || '').toLowerCase() === 'true',
      },
      200,
      { 'Cache-Control': 'no-store' }
    );
  } else {
    response = jsonResponse({ error: 'Not found' }, 404);
  }

  return applyEdgeSecurityHeaders(response, pathname);
}

/**
 * Daily Cloudflare Cron handler: prunes expired sessions from D1.
 */
export async function handleWorkerScheduled(env: WorkerEnv): Promise<void> {
  const now = env.nowEpoch ? env.nowEpoch() : Math.floor(Date.now() / 1000);
  await env.DB.prepare(`DELETE FROM sessions WHERE expires_at < ?`).bind(now).run();
}

export default {
  fetch: handleWorkerRequest,
  async scheduled(_controller: unknown, env: WorkerEnv): Promise<void> {
    await handleWorkerScheduled(env);
  },
};
