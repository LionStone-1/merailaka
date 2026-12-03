// Disposable CI database only. Never run against production or a data-bearing database.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import pg from 'pg'

const address = new URL(process.env.AUDIT_TEST_DATABASE_URL ?? '')
assert.ok(['localhost', '127.0.0.1'].includes(address.hostname), 'Only a loopback CI database is permitted')
assert.equal(address.pathname, '/audit_confirmation', 'Use the dedicated disposable audit_confirmation database')
const pool = new pg.Pool({ connectionString: address.href, max: 12 })
const migration = await fs.readFile(new URL('../supabase/migrations/20261202100000_confirm_pending_ward_report.sql', import.meta.url), 'utf8')
async function asRole(role, sql, params = []) {
  assert.ok(['anon', 'authenticated', 'service_role'].includes(role))
  const c = await pool.connect()
  try {
    await c.query('BEGIN')
    await c.query(`SET LOCAL ROLE ${role}`)
    const result = await c.query(sql, params)
    await c.query('COMMIT')
    return result
  } catch (e) { await c.query('ROLLBACK'); throw e } finally { c.release() }
}
const confirm = id => asRole('service_role', 'SELECT public.confirm_pending_ward_report($1) AS upvotes', [id])
try {
  assert.equal((await pool.query("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='public'")).rows[0].n, 0, 'Refuse a nonempty database')
  await pool.query(`CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
    CREATE TABLE public.ward_reports (id bigint PRIMARY KEY, status text NOT NULL DEFAULT 'pending', upvotes integer NOT NULL DEFAULT 0);
    ALTER TABLE public.ward_reports ENABLE ROW LEVEL SECURITY;
    GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
    GRANT SELECT, UPDATE ON public.ward_reports TO service_role;
    INSERT INTO public.ward_reports(id,status) VALUES (1,'pending'),(2,'approved'),(3,'rejected');`)
  await pool.query(migration)
  const acl = await pool.query(`SELECT r, has_function_privilege(r,'public.confirm_pending_ward_report(bigint)','EXECUTE') AS allowed FROM unnest(ARRAY['anon','authenticated','service_role']) r`)
  assert.deepEqual(acl.rows, [{r:'anon',allowed:false},{r:'authenticated',allowed:false},{r:'service_role',allowed:true}])
  const fn = (await pool.query("SELECT prosrc, prosecdef, provolatile, proconfig FROM pg_proc WHERE oid='public.confirm_pending_ward_report(bigint)'::regprocedure")).rows[0]
  assert.equal(fn.prosecdef, false); assert.equal(fn.provolatile, 'v')
  assert.equal(fn.prosrc.trim(), migration.split('AS $$')[1].split('$$;')[0].trim())
  assert.ok(fn.proconfig.includes('search_path=""'))
  for (const role of ['anon','authenticated']) await assert.rejects(asRole(role,'SELECT public.confirm_pending_ward_report(1)'), e=>e.code==='42501')
  assert.equal((await confirm(1)).rows[0].upvotes, 1)
  await Promise.all(Array.from({length:24},()=>confirm(1)))
  assert.equal((await pool.query('SELECT upvotes FROM public.ward_reports WHERE id=1')).rows[0].upvotes,25)
  for (const id of [2,3,999]) assert.equal((await confirm(id)).rows[0].upvotes,null)
  await pool.query(`CREATE FUNCTION public.simulate_failed_write() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic failure' USING ERRCODE='23514'; END $$;
    CREATE TRIGGER synthetic_failure BEFORE UPDATE ON public.ward_reports FOR EACH ROW EXECUTE FUNCTION public.simulate_failed_write();`)
  await assert.rejects(confirm(1),e=>e.code==='23514')
  assert.equal((await pool.query('SELECT upvotes FROM public.ward_reports WHERE id=1')).rows[0].upvotes,25)
  await pool.query('DROP TRIGGER synthetic_failure ON public.ward_reports')
  assert.equal((await confirm(1)).rows[0].upvotes,26)
  console.log('PASS: exact migration, service-only execution, RLS-compatible invoker, concurrent increments, non-pending exclusion, failed-write rollback and successful retry')
} finally { await pool.end() }
