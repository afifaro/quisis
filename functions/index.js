// Cloudflare Pages Function untuk "/" : menyisipkan judul, deskripsi, dan logo kuis ke meta tag (pratinjau link WhatsApp, dll.)
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sv = f => f && f.stringValue || '';
export async function onRequestGet({ request, env, next }) {
  const res = await next(), url = new URL(request.url), code = (url.searchParams.get('code') || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{3,12}$/.test(code) || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  try {
    const pid = env.FIREBASE_PROJECT_ID || 'kuisis-b0a4c', r = await fetch(`https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents/quizzes/${code}`);
    if (!r.ok) return res;
    const f = (await r.json()).fields || {}, bf = ((f.brand || {}).mapValue || {}).fields || {}, site = sv(bf.title) || 'Platform Kuis Interaktif';
    const title = `${sv(f.title) || 'Kuis'} — ${site}`.slice(0, 90);
    const desc = (sv(f.linkDesc) || `Kerjakan kuis ${sv(f.title)}${sv(f.subject) ? ' (' + sv(f.subject) + ')' : ''} secara online. Masukkan kode ${code}.`).slice(0, 200);
    const img = sv(bf.logo) ? url.origin + sv(bf.logo) : '';
    const meta = `<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url.origin + '/?code=' + code)}">${img ? `<meta property="og:image" content="${esc(img)}"><meta name="twitter:card" content="summary">` : ''}<meta name="description" content="${esc(desc)}">`;
    let html = await res.text();
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`).replace(/<head[^>]*>/i, m => m + meta);
    const h = new Headers(res.headers); h.delete('content-length'); h.set('cache-control', 'public, max-age=60');
    return new Response(html, { status: res.status, headers: h });
  } catch (e) { return res; }
}
