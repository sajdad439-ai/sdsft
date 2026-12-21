#!/usr/bin/env node
// =============================================================================
// Create (or reuse) the SUBSCRIBERS KV namespace on Cloudflare.
// Prints JSON: { id, account_id, title, created }
// =============================================================================
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) {
  console.error('CLOUDFLARE_API_TOKEN is required.');
  process.exit(1);
}

const API = 'https://api.cloudflare.com/client/v4';

async function cf(path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { errors: [{ message: text.slice(0, 300) }] };
  }
  if (!res.ok) {
    const msg = (body.errors || []).map((e) => e.message).join('; ') || res.statusText;
    throw new Error(`Cloudflare ${res.status}: ${msg}`);
  }
  return body.result;
}

async function accountId() {
  if (process.env.CLOUDFLARE_ACCOUNT_ID) return process.env.CLOUDFLARE_ACCOUNT_ID;
  const accounts = await cf('/accounts');
  if (!accounts.length) throw new Error('No Cloudflare accounts available for this token.');
  return accounts[0].id;
}

const account = await accountId();

const existing = await cf(`/accounts/${account}/storage/kv/namespaces?title=SUBSCRIBERS`);
if (existing.length) {
  const ns = existing[0];
  console.log(JSON.stringify({ id: ns.id, account_id: account, title: ns.title, created: false }));
  process.exit(0);
}

const ns = await cf(`/accounts/${account}/storage/kv/namespaces`, {
  method: 'POST',
  body: JSON.stringify({ title: 'SUBSCRIBERS' }),
});
console.log(JSON.stringify({ id: ns.id, account_id: account, title: ns.title, created: true }));
