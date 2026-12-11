import { Pool, PoolConfig } from 'pg';

const connectionString = process.env.DATABASE_URL || '';
const isSupabasePooler = connectionString.includes('supabase.com');

// Keep pool very small so Supabase Session Mode (max 15) and Serverless workers never exhaust connections
const poolConfig: PoolConfig = {
  connectionString,
  max: Number(process.env.PG_POOL_MAX) || 2,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
  allowExitOnIdle: true,
  ssl:
    process.env.NODE_ENV === 'production' || isSupabasePooler
      ? { rejectUnauthorized: false }
      : undefined,
};

// Always reuse singleton Pool across module reloads and serverless invocations
const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForPg.pgPool ??
  (() => {
    const instance = new Pool(poolConfig);
    instance.on('error', (err) => {
      console.error('Unexpected PostgreSQL pool error:', err.message);
    });
    return instance;
  })();

globalForPg.pgPool = pool;

export default pool;
