// =============================================================================
// idk plus — .mobileconfig generator
// -----------------------------------------------------------------------------
// Serves a configuration profile built around Apple's `com.apple.ProfileService`
// payload. When the user installs it, iOS POSTs the requested DeviceAttributes
// (UDID, name, product, version, model, serial) to our /callback endpoint — the
// same technique used by soonstor-style UDID portals.
//
// Nothing here touches device-wide settings: it is not an MDM profile, it does
// not route DNS, and it does not install a root CA.
// =============================================================================

export const PROFILE_PAYLOAD_TYPE = 'com.apple.ProfileService';
export const PROFILE_DEVICE_ATTRIBUTES = [
  'UDID',
  'DEVICE_NAME',
  'PRODUCT',
  'VERSION',
  'MODEL',
  'SERIAL',
];

function uuid() {
  return crypto.randomUUID().toUpperCase();
}

/**
 * Build the profile XML.
 * @param {string} origin   Public origin of the Worker (no trailing slash).
 * @param {string} [nonce]  Optional browser nonce appended to the callback URL.
 */
export function buildMobileConfig(origin, nonce) {
  const base = String(origin || 'https://example.com').replace(/\/+$/, '');
  const callback = nonce ? `${base}/callback?nonce=${encodeURIComponent(nonce)}` : `${base}/callback`;

  const attrs = PROFILE_DEVICE_ATTRIBUTES.map((a) => `\t\t\t\t<string>${a}</string>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>PayloadContent</key>
	<array>
		<dict>
			<key>PayloadType</key>
			<string>${PROFILE_PAYLOAD_TYPE}</string>
			<key>PayloadIdentifier</key>
			<string>com.idkplus.profile-service</string>
			<key>PayloadUUID</key>
			<string>${uuid()}</string>
			<key>PayloadVersion</key>
			<integer>1</integer>
			<key>URL</key>
			<string>${escapeXml(callback)}</string>
			<key>DeviceAttributes</key>
			<array>
${attrs}
			</array>
		</dict>
	</array>
	<key>PayloadDisplayName</key>
	<string>idk plus</string>
	<key>PayloadIdentifier</key>
	<string>com.idkplus.udid</string>
	<key>PayloadOrganization</key>
	<string>idk plus</string>
	<key>PayloadDescription</key>
	<string>يقوم هذا الملف بإرسال معرّف جهازك (UDID) إلى متجر idk plus لتفعيل اشتراكك. لا يقوم بتثبيت أي شهادة أو تعديل إعدادات الجهاز.</string>
	<key>PayloadType</key>
	<string>Configuration</string>
	<key>PayloadUUID</key>
	<string>${uuid()}</string>
	<key>PayloadVersion</key>
	<integer>1</integer>
</dict>
</plist>`;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Parse the body iOS POSTs to /callback. It is normally an XML plist whose
 * keys are the requested device attributes; JSON and query-string bodies are
 * accepted as a fallback.
 */
export function parseCallbackBody(text) {
  const out = {};
  if (!text) return out;

  // XML plist: <key>UDID</key><string>...</string>
  const keyRe = /<key>\s*([^<]+?)\s*<\/key>\s*<(?:string|integer|real|true|false)>([^<]*)</g;
  let m;
  while ((m = keyRe.exec(text)) !== null) {
    out[m[1].trim()] = decodeXmlEntities(m[2]);
  }
  if (Object.keys(out).length) return out;

  // JSON
  try {
    const json = JSON.parse(text);
    if (json && typeof json === 'object') return json;
  } catch {
    /* not JSON */
  }

  // Query string
  try {
    for (const [k, v] of new URLSearchParams(text)) out[k] = v;
  } catch {
    /* ignore */
  }
  return out;
}

function decodeXmlEntities(value) {
  return String(value)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Pull a usable UDID out of a parsed callback payload. */
export function udidFromPayload(payload) {
  const candidates = [
    payload.UDID,
    payload.udid,
    payload.UniqueDeviceID,
    payload.uniqueDeviceID,
    payload.deviceUDID,
    payload.DeviceUDID,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim();
  }
  return '';
}

/** Pull a human-readable device description out of a parsed callback payload. */
export function deviceFromPayload(payload) {
  return {
    name: firstString(payload.DEVICE_NAME, payload.DeviceName, payload.name),
    product: firstString(payload.PRODUCT, payload.Product, payload.product, payload.MODEL, payload.Model),
    model: firstString(payload.MODEL, payload.Model, payload.model),
    version: firstString(payload.VERSION, payload.Version, payload.version, payload.OS_VERSION),
    serial: firstString(payload.SERIAL, payload.Serial, payload.serial, payload.SerialNumber),
  };
}

function firstString(...values) {
  for (const v of values) if (typeof v === 'string' && v.trim()) return v.trim();
  return '';
}
