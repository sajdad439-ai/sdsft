// =============================================================================
// idk plus — Worker contract tests (run with `node --test test/`)
// Exercises the router against an in-memory KV stand-in. No Cloudflare account
// or network access required.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { buildMobileConfig, parseCallbackBody, udidFromPayload } from '../src/mobileconfig.js';

const ADMIN_KEY = 'test-admin-key';

function makeKv() {
  const map = new Map();
  return {
    async get(k) {
      return map.has(k) ? map.get(k) : null;
    },
    async put(k, v) {
      map.set(k, v);
    },
    async delete(k) {
      map.delete(k);
    },
    async list({ prefix = '' } = {}) {
      const names = [...map.keys()].filter((k) => k.startsWith(prefix)).sort();
      return { keys: names.map((name) => ({ name, metadata: null })), list_complete: true, cursor: null };
    },
  };
}

function makeEnv(kv = makeKv()) {
  return { SUBSCRIBERS: kv, ADMIN_KEY };
}

async function call(env, path, init = {}) {
  const req = new Request(`https://idk-plus.example.com${path}`, init);
  return worker.fetch(req, env);
}

async function json(res) {
  return res.json();
}

// -----------------------------------------------------------------------------
test('GET / serves the branded storefront', async () => {
  const res = await call(makeEnv(), '/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const html = await res.text();
  assert.match(html, /idk plus/);
  assert.match(html, /إدارة/);
  assert.match(html, /dev idk \(@x_arw\)/);
  assert.match(html, /@xar_ipa/);
  assert.doesNotMatch(html, /KSign|Ksign|أفق/);
});

test('GET /udid.mobileconfig returns a ProfileService profile', async () => {
  const res = await call(makeEnv(), '/udid.mobileconfig');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /aspen-config/);
  const body = await res.text();
  assert.match(body, /com\.apple\.ProfileService/);
  assert.match(body, /<string>UDID<\/string>/);
  assert.match(body, /<string>Configuration<\/string>/);
  assert.match(body, /\/callback\?nonce=/);
  assert.match(res.headers.get('set-cookie') || '', /idk_nonce=/);
});

test('mobileconfig body is parseable and carries the callback url', () => {
  const xml = buildMobileConfig('https://store.example.com', 'abc');
  assert.match(xml, /https:\/\/store\.example\.com\/callback\?nonce=abc/);
  assert.match(xml, /<key>PayloadDisplayName<\/key>\s*<string>idk plus<\/string>/);
});

test('parseCallbackBody reads an XML plist payload', () => {
  const xml = `<?xml version="1.0"?><plist version="1.0"><dict>
    <key>UDID</key><string>00008110-001A2B3C4D5E</string>
    <key>DEVICE_NAME</key><string>Ali iPhone</string>
    <key>PRODUCT</key><string>iPhone15,2</string>
    <key>VERSION</key><string>18.2</string>
  </dict></plist>`;
  const payload = parseCallbackBody(xml);
  assert.equal(udidFromPayload(payload), '00008110-001A2B3C4D5E');
  assert.equal(payload.DEVICE_NAME, 'Ali iPhone');
});

test('callback stores the device as inactive and links the nonce', async () => {
  const env = makeEnv();
  const nonce = 'nonce-123';
  const kv = env.SUBSCRIBERS;
  await kv.put('nonce:' + nonce, '');

  const body = `UDID=00008110-001A2B3C4D5E&DEVICE_NAME=Ali%20iPhone&PRODUCT=iPhone15%2C2&VERSION=18.2`;
  const res = await call(env, `/callback?nonce=${nonce}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  });
  assert.equal(res.status, 200);

  const stored = JSON.parse(await kv.get('udid:00008110001A2B3C4D5E'));
  assert.equal(stored.active, false);
  assert.equal(stored.name, 'Ali iPhone');
  assert.equal(stored.udid, '00008110001A2B3C4D5E');
  assert.equal(await kv.get('nonce:' + nonce), '00008110001A2B3C4D5E');
});

test('api/check reports active false then true after admin enable', async () => {
  const env = makeEnv();
  await call(env, '/api/check?udid=ABC123').then(async (r) => {
    const d = await json(r);
    assert.equal(d.active, false);
    assert.equal(d.known, false);
  });

  const enable = await call(env, '/api/admin/users', {
    method: 'POST',
    headers: { authorization: `Bearer ${ADMIN_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ udid: 'ABC123', name: 'Ali', active: true }),
  });
  assert.equal(enable.status, 200);

  const check = await call(env, '/api/check?udid=abc-123');
  const d = await json(check);
  assert.equal(d.active, true);
  assert.equal(d.udid, 'ABC123');
});

test('admin routes reject a missing or wrong key', async () => {
  const env = makeEnv();
  const noKey = await call(env, '/api/admin/users');
  assert.equal(noKey.status, 401);

  const badKey = await call(env, '/api/admin/users', {
    headers: { authorization: 'Bearer nope' },
  });
  assert.equal(badKey.status, 401);
});

test('admin GET lists subscribers and DELETE removes one', async () => {
  const env = makeEnv();
  const auth = { authorization: `Bearer ${ADMIN_KEY}` };

  await call(env, '/api/admin/users', {
    method: 'POST',
    headers: { ...auth, 'content-type': 'application/json' },
    body: JSON.stringify({ udid: 'AAA', name: 'One', active: true }),
  });
  await call(env, '/api/admin/users', {
    method: 'POST',
    headers: { ...auth, 'content-type': 'application/json' },
    body: JSON.stringify({ udid: 'BBB', name: 'Two', active: false }),
  });

  const list = await json(await call(env, '/api/admin/users', { headers: auth }));
  assert.equal(list.users.length, 2);

  const del = await json(
    await call(env, '/api/admin/users?udid=AAA', { method: 'DELETE', headers: auth }),
  );
  assert.equal(del.deleted, true);

  const after = await json(await call(env, '/api/admin/users', { headers: auth }));
  assert.equal(after.users.length, 1);
  assert.equal(after.users[0].udid, 'BBB');
});

test('admin POST supports enable/disable actions', async () => {
  const env = makeEnv();
  const auth = { authorization: `Bearer ${ADMIN_KEY}`, 'content-type': 'application/json' };

  await call(env, '/api/admin/users', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ udid: 'CCC', name: 'Three', active: true }),
  });
  const off = await json(
    await call(env, '/api/admin/users', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ udid: 'CCC', action: 'disable' }),
    }),
  );
  assert.equal(off.user.active, false);

  const on = await json(
    await call(env, '/api/admin/users', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ udid: 'CCC', action: 'enable' }),
    }),
  );
  assert.equal(on.user.active, true);
});

test('api/status resolves only once a device has reported in', async () => {
  const env = makeEnv();
  const pending = await json(await call(env, '/api/status?nonce=n1'));
  assert.equal(pending.done, false);

  await env.SUBSCRIBERS.put('nonce:n1', 'DDD');
  const done = await json(await call(env, '/api/status?nonce=n1'));
  assert.equal(done.done, true);
  assert.equal(done.udid, 'DDD');
});

test('api/apps returns the catalog with the default banner fallback', async () => {
  const res = await call(makeEnv(), '/api/apps');
  const d = await json(res);
  assert.ok(d.apps.length > 0);
  assert.ok(d.apps.every((a) => a.icon && a.icon.startsWith('https://')));
});

test('api/certificate 404s when no store certificate is configured', async () => {
  const res = await call(makeEnv(), '/api/certificate');
  assert.equal(res.status, 404);
});

test('healthz and unknown routes behave', async () => {
  const ok = await json(await call(makeEnv(), '/healthz'));
  assert.equal(ok.ok, true);
  const missing = await call(makeEnv(), '/nope');
  assert.equal(missing.status, 404);
});

test('OPTIONS is answered with CORS', async () => {
  const res = await call(makeEnv(), '/api/check', { method: 'OPTIONS' });
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
});
