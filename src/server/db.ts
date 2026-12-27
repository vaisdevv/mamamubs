import type { PGlite } from '@electric-sql/pglite';
import type { Pool } from 'pg';
import { readFileSync } from 'node:fs';
import { roles, type Role } from '../contracts';
import { check, config } from './env';
type Result = { rows: Record<string, unknown>[]; affectedRows?: number; rowCount?: number | null };
type Executor = { query: (text: string, values?: unknown[]) => Promise<Result> };
export const fixtureId = (role: Role) => '00000000-0000-4000-8000-00000000000' + (roles.indexOf(role) + 1);
export const pollId = '00000000-0000-4000-8000-000000000021';
export async function disposable() {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  await db.exec(readFileSync(process.cwd() + '/supabase/migrations/20261227035750_campaign.sql', 'utf8'));
  await db.exec(readFileSync(process.cwd() + '/supabase/migrations/20261227042914_poll_tally.sql', 'utf8'));
  await db.exec(readFileSync(process.cwd() + '/supabase/migrations/20261227044957_community.sql', 'utf8'));
  for (const role of roles)
    await db.query('insert into campaign.staff_user(id,role) values($1,$2)', [fixtureId(role), role]);
  await db.query("insert into campaign.poll(id,prompt,choices) values($1,'Sample','[]')", [pollId]);
  if (config().contacts)
    await db.exec(`
 grant insert on campaign.supporter,campaign.consent_record to mama_app;
 create policy demo on campaign.supporter for insert to mama_app with check(name like 'Sample %' and phone like '+120255501__');
 create policy demo on campaign.consent_record for insert to mama_app with check(version='demo');
 `);
  return db;
}
const g = globalThis as typeof globalThis & { testdb?: Promise<PGlite>; pool?: Pool };
export class Transaction {
  constructor(
    private executor: Executor,
    readonly actor: string | null,
  ) {}
  async rows<T>(query: string, args: unknown[] = []) {
    return (await this.executor.query(query, args)).rows as T[];
  }
  async change(query: string, args: unknown[] = []) {
    const res = await this.executor.query(query, args);
    return res.rowCount ?? res.affectedRows ?? 0;
  }
  async role() {
    const row = (await this.rows<{ role: Role }>('select team_role() as role'))[0];
    check(row.role && roles.includes(row.role) && row.role !== 'operator', 403);
    return row.role;
  }
  async audit(action: string, target?: string) {
    await this.change('insert into audit_log(actor,action,target) values($1,$2,$3)', [
      this.actor,
      action,
      target ?? null,
    ]);
  }
}
export async function scoped<T>(
  executor: Executor,
  actor: string | null,
  run: (tx: Transaction) => Promise<T>,
) {
  await executor.query('set local role mama_app');
  await executor.query('set local search_path = campaign, pg_catalog');
  await executor.query("select set_config('app.actor',$1,true),set_config('app.assurance',$2,true)", [
    actor || '',
    actor ? 'aal2' : '',
  ]);
  return run(new Transaction(executor, actor));
}
export async function transaction<T>(actor: string | null, run: (tx: Transaction) => Promise<T>) {
  const c = config();
  if (c.local) {
    const db = await (g.testdb ??= disposable());
    return db.transaction((tx) => scoped(tx, actor, run));
  }
  const { Pool } = await import('pg');
  const pool = (g.pool ??= new Pool({
    connectionString: c.remote!.DATABASE_URL,
    ssl: { rejectUnauthorized: true },
    max: 3,
    connectionTimeoutMillis: 4000,
    query_timeout: 5000,
  }));
  const client = await pool.connect();
  try {
    await client.query('begin');
    const value = await scoped(client, actor, run);
    await client.query('commit');
    return value;
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally {
    client.release();
  }
}
