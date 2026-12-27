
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
  BOT_GITHUB_TOKEN?: string;
  BOT_GITHUB_REPO?: string;
  fetchFn?: typeof fetch;
  nowEpoch?: () => number;
}

export interface AuthenticatedUser {
  githubId: number;
  handle: string;
  ghCreatedAt: number;
}
