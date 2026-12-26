// İmzalı paketi Google Play iç test kanalına taslak olarak yükler: PLAY_JSON='{...}' node play-yukle.js paket.aab
const crypto = require('crypto'), fs = require('fs');
const APP = 'com.plademy.elementpunchers', API = 'https://androidpublisher.googleapis.com', b64 = (x) => Buffer.from(x).toString('base64url');

async function call(url, opt = {}) {
  const r = await fetch(url, opt), body = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${new URL(url).pathname}\n${body}`);
  return body ? JSON.parse(body) : {};
}

async function main() {
  const file = process.argv[2], key = JSON.parse(process.env.PLAY_JSON), now = Math.floor(Date.now() / 1000), aud = 'https://oauth2.googleapis.com/token';
  const claim = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud, iat: now, exp: now + 3000 }));
  const jwt = claim + '.' + crypto.sign('RSA-SHA256', Buffer.from(claim), key.private_key).toString('base64url');
  const { access_token } = await call(aud, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const auth = { authorization: 'Bearer ' + access_token }, json = { ...auth, 'content-type': 'application/json' }, base = `${API}/androidpublisher/v3/applications/${APP}/edits`;
  const { id } = await call(base, { method: 'POST', headers: json, body: '{}' });
  const { versionCode } = await call(`${API}/upload/androidpublisher/v3/applications/${APP}/edits/${id}/bundles?uploadType=media`, { method: 'POST', headers: { ...auth, 'content-type': 'application/octet-stream' }, body: fs.readFileSync(file) });
  await call(`${base}/${id}/tracks/internal`, { method: 'PUT', headers: json, body: JSON.stringify({ track: 'internal', releases: [{ status: 'draft', versionCodes: [String(versionCode)] }] }) });
  await call(`${base}/${id}:commit`, { method: 'POST', headers: auth });
  console.log(`Yüklendi: ${versionCode}, iç test kanalında taslak`);
}
main().catch((e) => { console.error(e.message); process.exit(1); });
