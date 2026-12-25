/**
 * Minimal Cloudflare D1 & Worker runtime types so worker/ compiles cleanly
 * under strict TypeScript and runs in Vitest with zero extra dependencies.
 */

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
}

export interface WorkerEnv {
  DB: D1Database;
  SITE_ORIGIN: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  TURNSTILE_SECRET_KEY?: string;
  BAN_PEPPER: string;
  SUBMISSIONS_PAUSED?: string;
  /** Optional least-privilege Bot GitHub App token & owner/repo for Lane 2 add-on PRs. */
  BOT_GITHUB_TOKEN?: string;
  BOT_GITHUB_REPO?: string;
  /** Optional dependency injection for unit/integration tests. */
  fetchFn?: typeof fetch;
  nowEpoch?: () => number;
}

export interface AuthenticatedUser {
  githubId: number;
  handle: string;
  ghCreatedAt: number;
}
