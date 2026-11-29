// Proxy CORS mínimo para Cloudflare Workers. Solo reenvía a los dos orígenes del santoral.
// Uso: https://<tu-worker>.workers.dev/?url=<URL codificada>
const ALLOWED = ['https://liturcal.org/api/v1/', 'https://www.santopedia.com/widget.rss'];

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*'
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'GET') return new Response('Método no permitido', { status: 405, headers: cors });

    const target = new URL(request.url).searchParams.get('url') || '';
    if (!ALLOWED.some(p => target.startsWith(p))) {
      return new Response('URL no permitida', { status: 403, headers: cors });
    }

    const upstream = await fetch(target, {
      headers: { 'User-Agent': 'CapturataSantoral/3.0' },
      cf: { cacheTtl: 900, cacheEverything: true }
    });
    const headers = new Headers(cors);
    headers.set('Content-Type', upstream.headers.get('Content-Type') || 'text/plain; charset=utf-8');
    headers.set('Cache-Control', 'public, max-age=900');
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
