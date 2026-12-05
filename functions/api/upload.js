// Cloudflare Pages Function: POST /api/upload  (butuh binding R2 "IMAGES")
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
const PID = env => env.FIREBASE_PROJECT_ID || 'kuisis-b0a4c';
let JW = null, JWt = 0;
async function keys() { if (JW && Date.now() - JWt < 36e5) return JW; const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); JW = (await r.json()).keys; JWt = Date.now(); return JW; }
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function verify(tok, pid) {
  const [h, p, s] = tok.split('.'); if (!s) throw new Error('token');
  const hd = JSON.parse(new TextDecoder().decode(b64(h))), pl = JSON.parse(new TextDecoder().decode(b64(p)));
  const k = (await keys()).find(x => x.kid === hd.kid); if (!k || hd.alg !== 'RS256') throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(s), new TextEncoder().encode(h + '.' + p))) throw new Error('sig');
  if (pl.aud !== pid || pl.iss !== 'https://securetoken.google.com/' + pid || pl.exp < Date.now() / 1e3 || !pl.sub) throw new Error('claims');
  return pl;
}
const val = f => !f ? undefined : 'integerValue' in f ? +f.integerValue : 'booleanValue' in f ? f.booleanValue : 'stringValue' in f ? f.stringValue : f;
export async function onRequestPost({ request, env }) {
  const pid = PID(env), base = `https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents`;
  const ct = (request.headers.get('content-type') || '').split(';')[0], size = +request.headers.get('content-length') || 0;
  if (!['image/webp', 'image/jpeg', 'image/png'].includes(ct)) return J({ error: 'Format harus WebP/JPEG/PNG' }, 415);
  if (size > 200 * 1024) return J({ error: 'Ukuran gambar maksimal 200 KB' }, 413);
  const tok = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  let pl; try { pl = await verify(tok, pid); } catch (e) { return J({ error: 'Sesi tidak valid, login ulang' }, 401); }
  const uid = pl.sub, H = { authorization: 'Bearer ' + tok }, did = request.headers.get('x-device-id') || '';
  const g = p => fetch(`${base}/${p}`, { headers: H });
  const [ur, cr, ar] = await Promise.all([g('users/' + uid), g('config/app'), g('admins/' + uid)]);
  if (!ur.ok) return J({ error: 'Profil belum dibuat' }, 403);
  const ud = await ur.json(), f = ud.fields || {}, admin = ar.ok, promo = cr.ok && val(((await cr.json()).fields || {}).promo) === true;
  const buf = await request.arrayBuffer(); if (buf.byteLength > 200 * 1024) return J({ error: 'Ukuran gambar maksimal 200 KB' }, 413);
  const bytes = (val(f.usedBytes) || 0) + buf.byteLength;
  const patch = (mask, fields) => fetch(`${base}/users/${uid}?${mask.map(m => 'updateMask.fieldPaths=' + m).join('&')}&currentDocument.updateTime=${encodeURIComponent(ud.updateTime)}`, { method: 'PATCH', headers: { ...H, 'content-type': 'application/json' }, body: JSON.stringify({ fields }) });
  if (admin) await patch(['usedBytes'], { usedBytes: { integerValue: String(bytes) } });
  if (!admin) {
    const devs = ((f.devices || {}).arrayValue || {}).values || [];
    if (val(f.status) !== 'active') return J({ error: 'Akun dinonaktifkan' }, 403);
    if (val(f.profileDone) !== true) return J({ error: 'Lengkapi profil dulu' }, 403);
    if (!devs.some(d => val(d.mapValue.fields.id) === did)) return J({ error: 'Perangkat belum disetujui admin' }, 403);
    const used = val(f.usedImg) || 0;
    if (!promo && used >= (val(f.quotaImg) || 0)) return J({ error: `Kuota unggah gambar habis (${used}/${val(f.quotaImg) || 0})` }, 403);
    const pr = await patch(['usedImg', 'usedBytes'], { usedImg: { integerValue: String(used + 1) }, usedBytes: { integerValue: String(bytes) } });
    if (!pr.ok) return J({ error: 'Gagal memperbarui kuota, coba lagi' }, 409);
  }
  const key = `q/${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ct.split('/')[1]}`;
  await env.IMAGES.put(key, buf, { httpMetadata: { contentType: ct } });
  return J({ url: '/img/' + key });
}
