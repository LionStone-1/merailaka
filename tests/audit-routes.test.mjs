import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test, { beforeEach } from 'node:test'

const state = { limited: null, calls: [], result: { data: 1, error: null } }
globalThis.__auditRoute = state
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      '@supabase/supabase-js': `export function createClient(){return {rpc:async(name,args)=>{const s=globalThis.__auditRoute;s.calls.push({name,args});return s.result}}}`,
      '@/lib/ratelimit': `export const makeReportLimiter=()=>{};export async function enforceRateLimit(){return globalThis.__auditRoute.limited}`,
    }
    if (mocks[specifier]) return { url: `data:text/javascript,${encodeURIComponent(mocks[specifier])}`, shortCircuit: true }
    return nextResolve(specifier, context)
  },
})
const { POST } = await import('../apps/web/app/api/confirm-report/route.ts')
const { readReportConfirmation } = await import('../apps/web/lib/report-confirmation.ts')
const post = body => new Request('http://localhost/api/confirm-report', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) })
beforeEach(() => {
  state.limited = null; state.calls = []; state.result = { data: 1, error: null }
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.test'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'synthetic-test-key'
})
test('confirmation validates IDs before any database call', async () => {
  for (const body of ['invalid json', {}, { id: 0 }, { id: -1 }, { id: 1.5 }, { id: '1' }, { id: Number.MAX_SAFE_INTEGER + 1 }]) {
    assert.equal((await POST(post(body))).status, 400)
  }
  assert.equal(state.calls.length, 0)
})
test('rate limiting prevents a write and remains retryable for the client', async () => {
  state.limited = Response.json({ error: 'limited' }, { status: 429 })
  await assert.rejects(readReportConfirmation(await POST(post({ id: 1 }))))
  assert.equal(state.calls.length, 0)
  state.limited = null
  assert.deepEqual(await readReportConfirmation(await POST(post({ id: 1 }))), { upvotes: 1 })
})
test('missing service configuration fails closed without a database call', async () => {
  delete process.env.SUPABASE_SERVICE_ROLE_KEY
  assert.equal((await POST(post({ id: 1 }))).status, 503)
  assert.equal(state.calls.length, 0)
})
test('RPC failure exposes no internal details and a retry can succeed', async () => {
  state.result = { data: null, error: { code: 'SYNTHETIC_FAILURE', message: 'private database detail' } }
  const failed = await POST(post({ id: 7 }))
  assert.equal(failed.status, 503)
  assert.doesNotMatch(await failed.clone().text(), /private database detail/)
  await assert.rejects(readReportConfirmation(failed))
  state.result = { data: 2, error: null }
  assert.deepEqual(await readReportConfirmation(await POST(post({ id: 7 }))), { upvotes: 2 })
  assert.deepEqual(state.calls[1], { name: 'confirm_pending_ward_report', args: { p_report_id: 7 } })
})
test('missing or non-pending report cannot be acknowledged', async () => {
  state.result = { data: null, error: null }
  const response = await POST(post({ id: 7 }))
  assert.equal(response.status, 404)
  await assert.rejects(readReportConfirmation(response))
})
