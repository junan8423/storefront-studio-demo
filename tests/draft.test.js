'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { createHandler, firestoreStore, prompt, validate } = require('../server/draft');

// In-memory Firestore stand-in: transactions run one at a time, like Firestore's serializable ones.
function fakeDb() {
  const docs = new Map(); let chain = Promise.resolve();
  const snap = id => ({ exists: docs.has(id), get: key => (docs.get(id) || {})[key] });
  const ref = id => ({ id, get: async () => snap(id) });
  const db = {
    docs,
    collection: name => ({ doc: key => ref(name + '/' + key) }),
    runTransaction(fn) {
      const run = chain.then(async () => {
        await new Promise(r => setImmediate(r));
        const writes = [];
        const tx = { get: async r => snap(r.id), set: (r, v, o) => writes.push(() => docs.set(r.id, o && o.merge ? { ...(docs.get(r.id) || {}), ...v } : v)), delete: r => writes.push(() => docs.delete(r.id)) };
        const out = await fn(tx); writes.forEach(w => w()); return out;
      });
      chain = run.catch(() => {}); return run;
    }
  };
  return db;
}
const FieldValue = { serverTimestamp: () => 'ts' };
function memoryStore(now = Date.now) {
  const db = fakeDb(); const store = firestoreStore(db, FieldValue, now);
  store.used = () => Number((db.docs.get('draftUsage/' + new Date(now() + 9 * 3600000).toISOString().slice(0, 10)) || {}).count || 0);
  store.db = db; return store;
}
function fakeClaude(reply) {
  const calls = [];
  return { calls, beta: { messages: { create: async params => { calls.push(params); return typeof reply === 'function' ? reply(params) : reply; } } } };
}
const ok = { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ blocks: [{ title: '아침 첫 단계', text: '세안 후 가볍게 바릅니다.' }], notes: ['용량 확인'] }) }] };
const env = { STUDIO_ACCESS_CODE: 'team-code-0123456789', ANTHROPIC_API_KEY: 'x', DRAFT_DAILY_LIMIT: '2', ALLOWED_ORIGINS: 'https://junan8423.github.io' };
const body = { industry: 'beauty', brand: 'YUNLU', count: 3, product: { name: '그린 티 토너', price: 24000, facts: '녹차 잎 추출물을 담은 가벼운 토너. 150 mL. 세안 후 첫 단계에 사용.' } };
function call(handler, { method = 'POST', code = 'team-code-0123456789', origin = 'https://junan8423.github.io', data = body, ip = '1.1.1.1' } = {}) {
  return new Promise(resolve => {
    const headers = {}; const res = { statusCode: 0, setHeader: (k, v) => { headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json(b) { resolve({ status: this.statusCode, body: b, headers }); }, end() { resolve({ status: this.statusCode, headers }); } };
    handler({ method, body: data, headers: { origin, 'x-studio-code': code, 'x-forwarded-for': ip } }, res);
  });
}
const make = (reply = ok, extra = {}) => { const store = memoryStore(); const claude = fakeClaude(reply); return { store, claude, handler: createHandler({ claude, store, env: { ...env, ...extra }, now: Date.now }) }; };

test('returns a draft and sends the documented request shape', async () => {
  const { handler, claude } = make();
  const r = await call(handler);
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.blocks.length, 1);
  assert.strictEqual(r.body.remaining, 1);
  assert.strictEqual(r.headers['Access-Control-Allow-Origin'], 'https://junan8423.github.io');
  const p = claude.calls[0];
  assert.strictEqual(p.model, 'claude-opus-5-5');
  assert.strictEqual(p.fallbacks, 'default');
  assert.strictEqual(p.output_config.format.type, 'json_schema');
  assert.ok(!('thinking' in p) && !('temperature' in p));
});
test('rejects a wrong code and locks after five failures', async () => {
  const { handler, claude } = make();
  for (let i = 0; i < 4; i++) assert.strictEqual((await call(handler, { code: 'nope' })).status, 401);
  const fifth = await call(handler, { code: 'nope' });
  assert.match(fifth.body.error, /잠겼습니다/);
  const locked = await call(handler);
  assert.strictEqual(locked.status, 429);
  assert.strictEqual((await call(handler, { ip: '2.2.2.2' })).status, 200);
  assert.strictEqual(claude.calls.length, 1);
});
test('stops at the daily limit', async () => {
  const { handler, claude } = make();
  await call(handler); await call(handler);
  const third = await call(handler);
  assert.strictEqual(third.status, 429);
  assert.strictEqual(claude.calls.length, 2);
});
test('blocks other origins, other methods and missing setup', async () => {
  assert.strictEqual((await call(make().handler, { origin: 'https://evil.example' })).status, 403);
  assert.strictEqual((await call(make().handler, { method: 'GET' })).status, 405);
  assert.strictEqual((await call(make(ok, { ANTHROPIC_API_KEY: '' }).handler)).status, 503);
});
test('validates input before spending a call', async () => {
  const { handler, claude, store } = make();
  const r = await call(handler, { data: { product: { name: '토너', facts: '짧음' } } });
  assert.strictEqual(r.status, 400);
  assert.strictEqual(claude.calls.length, 0);
  assert.strictEqual(store.used(), 0);
  assert.strictEqual(validate({ count: 99, product: { name: 'a', facts: 'x'.repeat(30) } }).count, 8);
});
test('handles refusal and broken output', async () => {
  assert.strictEqual((await call(make({ stop_reason: 'refusal', content: [] }).handler)).status, 422);
  assert.strictEqual((await call(make({ stop_reason: 'end_turn', content: [{ type: 'text', text: 'not json' }] }).handler)).status, 502);
  const err = Object.assign(new Error('busy'), { status: 529 });
  assert.strictEqual((await call(make(() => { throw err; }).handler)).status, 503);
});
test('prompt keeps worker text inside the product tag and names the law', () => {
  const { system, user } = prompt(validate(body));
  assert.match(system, /화장품법 제13조/);
  assert.match(user, /<product>[\s\S]*녹차 잎[\s\S]*<\/product>/);
});
test('racing wrong codes cannot clear an active lock', async () => {
  const { handler } = make();
  await Promise.all(Array.from({ length: 12 }, () => call(handler, { code: 'nope' })));
  assert.strictEqual((await call(handler)).status, 429);
});
test('locked addresses do not shut out the team', async () => {
  const { handler } = make();
  for (let i = 0; i < 30; i++) await call(handler, { code: 'nope', ip: '10.0.0.' + (i % 6) });
  assert.strictEqual((await call(handler, { ip: '9.9.9.9' })).status, 200);
});
test('refuses to run with a short access code', async () => {
  assert.strictEqual((await call(make(ok, { STUDIO_ACCESS_CODE: 'short' }).handler, { code: 'short' })).status, 503);
});
test('uses the platform address header before x-forwarded-for', async () => {
  const { handler } = make();
  for (let i = 0; i < 5; i++) await new Promise(resolve => {
    const res = { setHeader() {}, status() { return this; }, json: resolve, end: resolve };
    handler({ method: 'POST', body, headers: { origin: 'https://junan8423.github.io', 'x-studio-code': 'nope', 'x-vercel-forwarded-for': '7.7.7.7', 'x-forwarded-for': String(i) } }, res);
  });
  assert.strictEqual((await call(handler, { ip: '1.2.3.4' })).status, 200);
  const spoofed = await new Promise(resolve => {
    const res = { statusCode: 0, setHeader() {}, status(c) { this.statusCode = c; return this; }, json() { resolve(this.statusCode); }, end() { resolve(this.statusCode); } };
    handler({ method: 'POST', body, headers: { origin: 'https://junan8423.github.io', 'x-studio-code': 'team-code-0123456789', 'x-vercel-forwarded-for': '7.7.7.7', 'x-forwarded-for': 'new' } }, res);
  });
  assert.strictEqual(spoofed, 429);
});
test('a lock is never shortened and expires on time', async () => {
  let t = 1e12; const store = memoryStore(() => t);
  for (let i = 0; i < 5; i++) await store.recordFailure('a', { max: 5, lockMs: 1000 });
  const until = await store.lockedUntil('a');
  t += 500; await store.recordFailure('a', { max: 5, lockMs: 1000 }); await store.clearFailures('a');
  assert.strictEqual(await store.lockedUntil('a'), until);
  t += 600; assert.ok(await store.lockedUntil('a') < t);
});
test('allows same-origin calls from a preview deployment', async () => {
  const { handler } = make();
  const status = await new Promise(resolve => {
    const res = { statusCode: 0, setHeader() {}, status(c) { this.statusCode = c; return this; }, json() { resolve(this.statusCode); }, end() { resolve(this.statusCode); } };
    handler({ method: 'POST', body, headers: { origin: 'https://storefront-studio-demo-git-x.vercel.app', host: 'storefront-studio-demo-git-x.vercel.app', 'x-studio-code': 'team-code-0123456789', 'x-real-ip': '3.3.3.3' } }, res);
  });
  assert.strictEqual(status, 200);
  assert.strictEqual((await call(handler, { origin: 'https://other.vercel.app' })).status, 403);
});
