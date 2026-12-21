#!/usr/bin/env bash
# =============================================================================
# idk plus — one-shot deploy
#   1. create/reuse the SUBSCRIBERS KV namespace
#   2. inject its id into wrangler.toml
#   3. push the ADMIN_KEY secret (when provided)
#   4. deploy the Worker
#
# Required env:  CLOUDFLARE_API_TOKEN
# Optional env:  CLOUDFLARE_ACCOUNT_ID, ADMIN_KEY
# =============================================================================
set -euo pipefail
cd "$(dirname "$0")/.."

: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"

echo "==> Resolving SUBSCRIBERS KV namespace"
KV_JSON="$(node scripts/setup-kv.mjs)"
KV_ID="$(printf '%s' "$KV_JSON" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.parse(s).id))')"
echo "    id: $KV_ID  ($(printf '%s' "$KV_JSON" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);process.stdout.write(j.created?"created":"reused")})'))"

echo "==> Injecting KV id into wrangler.toml"
sed -i.bak "s/__KV_NAMESPACE_ID__/${KV_ID}/" wrangler.toml
rm -f wrangler.toml.bak

if [ -n "${ADMIN_KEY:-}" ]; then
  echo "==> Uploading ADMIN_KEY secret"
  TMP="$(mktemp)"
  printf '{"ADMIN_KEY":"%s"}' "$ADMIN_KEY" > "$TMP"
  npx --yes wrangler@latest secret bulk "$TMP"
  rm -f "$TMP"
fi

echo "==> Deploying Worker"
npx --yes wrangler@latest deploy

echo "==> Done"
