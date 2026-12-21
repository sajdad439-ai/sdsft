// =============================================================================
// idk plus — Cloudflare Worker (KV: SUBSCRIBERS)
// -----------------------------------------------------------------------------
// Routes
//   GET  /                          storefront + hidden admin panel (Dark Glass)
//   GET  /udid.mobileconfig         ProfileService profile -> POSTs UDID to /callback
//   POST /callback                  receives UDID + device info, stores it in KV
//   GET  /api/check?udid=           subscription status  -> { active: true|false }
//   GET  /api/status?nonce=         poll helper linking a browser tab to a device
//   GET  /api/apps                  storefront catalog
//   GET  /api/certificate?udid=     the automatic store certificate (if configured)
//   GET  /api/admin/users           Bearer ADMIN_KEY — list subscribers
//   POST /api/admin/users           Bearer ADMIN_KEY — add / enable / disable
//   DELETE /api/admin/users?udid=   Bearer ADMIN_KEY — delete a subscriber
//   GET  /repo.json                 AltStore source for the iOS app
//   GET  /healthz                   liveness probe
// =============================================================================

import { renderIndex } from './site.js';
import { buildMobileConfig, parseCallbackBody, udidFromPayload, deviceFromPayload } from './mobileconfig.js';
import {
  getUser,
  listUsers,
  putUser,
  deleteUser,
  createNonce,
  resolveNonce,
  readNonce,
  getCertificate,
  normalizeUdid,
} from './store.js';
import { catalogApps, repoJson } from './catalog.js';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type, x-admin-key',
  'access-control-max-age': '86400',
};

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...CORS, ...extra },
  });
}

function fail(error, message, status = 400) {
  return json({ ok: false, error, message }, status);
}

function html(body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      ...extra,
    },
  });
}

function originOf(request) {
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

// -----------------------------------------------------------------------------
// Admin auth
// -----------------------------------------------------------------------------
function adminKey(env, request) {
  const auth = request.headers.get('authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim();
  return (request.headers.get('x-admin-key') || '').trim();
}

function requireAdmin(env, request) {
  const expected = (env.ADMIN_KEY || '').trim();
  if (!expected) return fail('admin_disabled', 'ADMIN_KEY is not configured on this Worker.', 500);
  const provided = adminKey(env, request);
  if (!provided || provided !== expected) return fail('unauthorized', 'Invalid or missing admin key.', 401);
  return null;
}

// -----------------------------------------------------------------------------
// Handlers
// -----------------------------------------------------------------------------
async function handleMobileConfig(request, env) {
  const nonce = crypto.randomUUID();
  await createNonce(env.SUBSCRIBERS, nonce);

  const xml = buildMobileConfig(originOf(request), nonce);
  const headers = {
    'content-type': 'application/x-apple-aspen-config; charset=utf-8',
    'content-disposition': 'attachment; filename="udid.mobileconfig"',
    'cache-control': 'no-store',
    'set-cookie': `idk_nonce=${encodeURIComponent(nonce)}; Path=/; Max-Age=3600; SameSite=Lax`,
  };
  return new Response(xml, { status: 200, headers });
}

async function handleCallback(request, env, url) {
  const text = await request.text();
  const payload = parseCallbackBody(text);
  const udid = normalizeUdid(udidFromPayload(payload));

  if (!udid) {
    // Still answer 200 so the device does not retry forever.
    return html(RECEIVED_PAGE(false), 200);
  }

  const device = deviceFromPayload(payload);
  const record = await putUser(env.SUBSCRIBERS, {
    udid,
    name: device.name,
    model: device.model || device.product,
    product: device.product,
    version: device.version,
    serial: device.serial,
    active: false, // a device is never active until an admin enables it
    source: 'profile',
  });

  const nonce = url.searchParams.get('nonce');
  if (nonce) await resolveNonce(env.SUBSCRIBERS, nonce, udid);

  return html(RECEIVED_PAGE(true, record.name, udid), 200);
}

async function handleCheck(url, env) {
  const udid = normalizeUdid(url.searchParams.get('udid') || '');
  if (!udid) return fail('udid_required', 'udid query parameter is required.');

  const user = await getUser(env.SUBSCRIBERS, udid);
  if (!user) {
    return json({ ok: true, udid, active: false, known: false, name: null, model: null, expiresAt: null });
  }
  return json({
    ok: true,
    udid,
    active: !!user.active,
    known: true,
    name: user.name ?? null,
    model: user.model ?? null,
    product: user.product ?? null,
    version: user.version ?? null,
    expiresAt: user.expiresAt ?? null,
  });
}

async function handleStatus(url, env) {
  const nonce = url.searchParams.get('nonce') || '';
  if (!nonce) return fail('nonce_required', 'nonce query parameter is required.');
  const udid = await readNonce(env.SUBSCRIBERS, nonce);
  if (!udid) return json({ ok: true, done: false });
  return json({ ok: true, done: true, udid });
}

async function handleApps() {
  return json({ ok: true, apps: catalogApps() });
}

async function handleCertificate(url, env) {
  const cert = await getCertificate(env.SUBSCRIBERS);
  if (!cert || !cert.p12Base64) {
    return fail('no_certificate', 'No store certificate is configured yet.', 404);
  }
  const udid = normalizeUdid(url.searchParams.get('udid') || '');
  if (udid) {
    const user = await getUser(env.SUBSCRIBERS, udid);
    if (!user || !user.active) {
      return fail('not_active', 'This device is not activated.', 403);
    }
  }
  return json({
    ok: true,
    name: cert.name || 'idk plus',
    p12Base64: cert.p12Base64,
    provisionBase64: cert.provisionBase64 || '',
    password: cert.password || '',
    expiresAt: cert.expiresAt || null,
  });
}

async function handleAdminUsers(request, env, url, method) {
  const denied = requireAdmin(env, request);
  if (denied) return denied;

  if (method === 'GET') {
    const udid = normalizeUdid(url.searchParams.get('udid') || '');
    if (udid) {
      const user = await getUser(env.SUBSCRIBERS, udid);
      if (!user) return fail('not_found', 'Subscriber not found.', 404);
      return json({ ok: true, user });
    }
    const users = await listUsers(env.SUBSCRIBERS);
    return json({ ok: true, users });
  }

  if (method === 'POST') {
    let body = {};
    try {
      body = await request.json();
    } catch {
      return fail('bad_request', 'JSON body is required.');
    }
    const udid = normalizeUdid(body.udid || body.UDID || '');
    if (!udid) return fail('udid_required', 'udid is required.');

    let record;
    if (body.action === 'enable') {
      record = await putUser(env.SUBSCRIBERS, { udid, active: true });
    } else if (body.action === 'disable') {
      record = await putUser(env.SUBSCRIBERS, { udid, active: false });
    } else {
      record = await putUser(env.SUBSCRIBERS, {
        udid,
        name: body.name,
        model: body.model,
        product: body.product,
        version: body.version,
        serial: body.serial,
        note: body.note,
        active: typeof body.active === 'boolean' ? body.active : undefined,
        expiresAt: body.expiresAt,
        source: 'admin',
      });
    }
    return json({ ok: true, user: record }, 200);
  }

  if (method === 'DELETE') {
    let udid = normalizeUdid(url.searchParams.get('udid') || '');
    if (!udid) {
      try {
        const body = await request.json();
        udid = normalizeUdid(body.udid || body.UDID || '');
      } catch {
        /* no body */
      }
    }
    if (!udid) return fail('udid_required', 'udid is required.');
    const existed = await deleteUser(env.SUBSCRIBERS, udid);
    if (!existed) return fail('not_found', 'Subscriber not found.', 404);
    return json({ ok: true, deleted: true, udid });
  }

  return fail('method_not_allowed', 'Unsupported method.', 405);
}

// -----------------------------------------------------------------------------
// Router
// -----------------------------------------------------------------------------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    try {
      if (path === '/' && method === 'GET') return html(renderIndex());

      if (path === '/udid.mobileconfig' && method === 'GET') {
        return await handleMobileConfig(request, env);
      }

      if (path === '/callback' && (method === 'POST' || method === 'GET')) {
        return await handleCallback(request, env, url);
      }

      if (path === '/api/check' && method === 'GET') return await handleCheck(url, env);
      if (path === '/api/status' && method === 'GET') return await handleStatus(url, env);
      if (path === '/api/apps' && method === 'GET') return await handleApps();
      if (path === '/api/certificate' && method === 'GET') return await handleCertificate(url, env);

      if (path === '/api/admin/users') return await handleAdminUsers(request, env, url, method);

      if (path === '/repo.json' && method === 'GET') {
        return json(repoJson(), 200, { 'access-control-allow-origin': '*' });
      }

      if (path === '/healthz' && method === 'GET') return json({ ok: true, ts: Date.now() });

      return fail('not_found', 'Unknown route.', 404);
    } catch (e) {
      console.error('idk plus worker error', path, e && e.stack ? e.stack : e);
      return fail('internal', 'Unexpected server error.', 500);
    }
  },
};

// -----------------------------------------------------------------------------
// The page iOS shows after the ProfileService POST.
// -----------------------------------------------------------------------------
function RECEIVED_PAGE(ok, name, udid) {
  const title = ok ? 'تم استلام بيانات الجهاز' : 'لم يتم العثور على معرّف الجهاز';
  const body = ok
    ? 'أُرسل معرّف جهازك إلى متجر idk plus. يمكنك الرجوع إلى الصفحة الآن؛ سيظهر حالة اشتراكك تلقائيًا.'
    : 'تعذّر قراءة معرّف الجهاز. حاول مرة أخرى من صفحة المتجر.';
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>${title}</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07080c;color:#f4f6fb;
font-family:-apple-system,BlinkMacSystemFont,"SF Arabic","Segoe UI",Tahoma,sans-serif;padding:24px;text-align:center}
.card{max-width:420px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);
border-radius:20px;padding:28px;backdrop-filter:blur(18px)}
h1{font-size:18px;margin:0 0 10px}
p{color:#98a0b3;font-size:13.5px;line-height:1.7}
.mono{direction:ltr;unicode-bidi:embed;font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:#6b7285;word-break:break-all}
</style>
</head>
<body>
<div class="card">
  <h1>${title}</h1>
  <p>${body}</p>
  ${ok && udid ? `<div class="mono">${udid}</div>` : ''}
  ${ok && name ? `<p style="margin-top:10px">${name}</p>` : ''}
</div>
</body>
</html>`;
}
