// =============================================================================
// idk plus — KV store layer
// -----------------------------------------------------------------------------
// Single source of truth for subscriber records in the `SUBSCRIBERS` KV
// namespace. Every key is namespaced so the same namespace can later hold
// other records (certificates, nonces, catalogs) without collisions.
//
// Record shape (JSON value):
// {
//   udid, name, model, product, version, serial,
//   active, note, createdAt, updatedAt, expiresAt, source
// }
// =============================================================================

export const UDID_PREFIX = 'udid:';
export const NONCE_PREFIX = 'nonce:';
export const CERT_KEY = 'store:certificate';
export const CATALOG_KEY = 'store:catalog';

/** Normalise a UDID: uppercase, no whitespace/dashes. */
export function normalizeUdid(udid) {
  return String(udid || '').trim().toUpperCase().replace(/[\s-]/g, '');
}

export function udidKey(udid) {
  return UDID_PREFIX + normalizeUdid(udid);
}

/** Compact metadata stored alongside the value so list operations stay cheap. */
function metaOf(record) {
  return {
    udid: record.udid,
    name: record.name,
    model: record.model,
    active: record.active,
    createdAt: record.createdAt,
    expiresAt: record.expiresAt ?? null,
  };
}

export async function getUser(kv, udid) {
  const raw = await kv.get(udidKey(udid));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * List every subscriber. Uses KV metadata when present and falls back to
 * reading the value for records written before metadata was set.
 */
export async function listUsers(kv) {
  const out = [];
  let cursor;
  do {
    const page = await kv.list({ prefix: UDID_PREFIX, cursor });
    for (const item of page.keys) {
      const m = item.metadata || {};
      if (m.udid) {
        out.push(m);
      } else {
        const raw = await kv.get(item.name);
        try {
          out.push(JSON.parse(raw));
        } catch {
          out.push({ udid: item.name.slice(UDID_PREFIX.length), name: '', active: false });
        }
      }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

/**
 * Insert or update a subscriber.
 * `active` defaults to the previous value, or `false` for a brand new record —
 * a device that merely installed the profile is never active by default.
 */
export async function putUser(kv, input) {
  const udid = normalizeUdid(input.udid);
  if (!udid) throw new Error('udid_required');
  const prev = await getUser(kv, udid);
  const now = Date.now();
  const record = {
    udid,
    name: input.name ?? prev?.name ?? 'iPhone',
    model: input.model ?? prev?.model ?? '',
    product: input.product ?? prev?.product ?? '',
    version: input.version ?? prev?.version ?? '',
    serial: input.serial ?? prev?.serial ?? '',
    active: typeof input.active === 'boolean' ? input.active : (prev?.active ?? false),
    note: input.note ?? prev?.note ?? '',
    source: input.source ?? prev?.source ?? 'admin',
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
    expiresAt: input.expiresAt ?? prev?.expiresAt ?? null,
  };
  await kv.put(udidKey(udid), JSON.stringify(record), { metadata: metaOf(record) });
  return record;
}

export async function deleteUser(kv, udid) {
  const key = udidKey(udid);
  const existed = (await kv.get(key)) !== null;
  await kv.delete(key);
  return existed;
}

// -----------------------------------------------------------------------------
// Nonces — link a browser tab to the device that installs its profile.
// -----------------------------------------------------------------------------
export async function createNonce(kv, nonce) {
  await kv.put(NONCE_PREFIX + nonce, '', { expirationTtl: 3600 });
}

export async function resolveNonce(kv, nonce, udid) {
  if (!nonce) return false;
  await kv.put(NONCE_PREFIX + nonce, normalizeUdid(udid), { expirationTtl: 3600 });
  return true;
}

export async function readNonce(kv, nonce) {
  const value = await kv.get(NONCE_PREFIX + nonce);
  return value && value.trim() ? value : null;
}

// -----------------------------------------------------------------------------
// Store certificate (the automatic certificate that ships with the store).
// Value: { p12Base64, provisionBase64, password, expiresAt, name }
// -----------------------------------------------------------------------------
export async function getCertificate(kv) {
  const raw = await kv.get(CERT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
