// Cloudflare Pages Function: GET /img/q/...  (membaca dari R2 "IMAGES")
export async function onRequestGet({ params, env }) {
  const key = (Array.isArray(params.path) ? params.path : [params.path]).join('/');
  if (!key.startsWith('q/')) return new Response('Not found', { status: 404 });
  const o = await env.IMAGES.get(key); if (!o) return new Response('Not found', { status: 404 });
  return new Response(o.body, { headers: { 'content-type': (o.httpMetadata || {}).contentType || 'image/webp', 'cache-control': 'public, max-age=31536000, immutable' } });
}
