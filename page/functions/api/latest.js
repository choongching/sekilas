// Sekilas read address: GET /api/latest
// Hands the page the one ready-made snapshot that the collector (malaysia-news-collector) rebuilds every 5 minutes.
// Read-only: it never writes to the database. Each visit reads 1 row, or 2 when the snapshot is new to the visitor.
export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  let head = null;
  try {
    head = await env.DB.prepare('SELECT built_at FROM snapshot WHERE id = 1').first();
  } catch {
    head = null; // the collector update hasn't made its first snapshot yet
  }
  if (!head) {
    return Response.json({ error: 'No snapshot yet. The collector builds one every 5 minutes.' }, { status: 503, headers: { 'cache-control': 'no-store', 'retry-after': '300' } });
  }
  const etag = `"${head.built_at}"`;
  const headers = { etag, 'cache-control': 'public, max-age=60', 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff' };
  const sent = (request.headers.get('if-none-match') || '').split(',').map((s) => s.trim().replace(/^W\//, ''));
  if (sent.includes(etag)) return new Response(null, { status: 304, headers });
  const row = await env.DB.prepare('SELECT body FROM snapshot WHERE id = 1').first();
  return new Response(request.method === 'HEAD' ? null : row.body, { headers });
}
