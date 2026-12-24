// Local test of collector v3 on node:sqlite (a stand-in for D1). Fake feeds and fake market sources.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync('./worker.js', 'utf8').replace("import FEEDS from './feeds.json';", 'const FEEDS = ' + fs.readFileSync('./feeds.json', 'utf8') + ';');
fs.writeFileSync('./.w3.mjs', src);
const W = await import('./.w3.mjs');
const db = new DatabaseSync(':memory:');
db.exec(fs.readFileSync('./schema.sql', 'utf8'));
let writes = 0, reads = 0, subreq = 0;
const prep = (sql) => ({ _sql: sql, _args: [], bind(...a) { return { ...this, _args: a }; },
  async all() { subreq++; const r = db.prepare(this._sql).all(...this._args); reads += r.length; return { results: r }; },
  async first() { subreq++; reads++; return db.prepare(this._sql).get(...this._args); },
  async run() { subreq++; const r = db.prepare(this._sql).run(...this._args); writes += Number(r.changes); return { meta: { changes: Number(r.changes) } }; } });
const env = { DB: { prepare: prep, async batch(st) { subreq++; const out = []; for (const s of st) { const r = db.prepare(s._sql).run(...s._args); writes += Number(r.changes); out.push({ meta: { changes: Number(r.changes) } }); } return out; } }, STATS_KEY: 'k' };
const T0 = Date.parse('2026-12-31T03:00:00Z');
const rss = (tag, n, now) => `<?xml version="1.0"?><rss><channel>${Array.from({ length: n }, (_, i) => `<item><title>Headline ${tag} ${i}</title><link>https://x.my/${tag}/${i}</link><pubDate>${new Date(now - i * 6e4).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
let feedCalls = 0, tickNow = T0;
globalThis.fetch = async (url) => {
  subreq++;
  if (url.includes('exchangerates')) return Response.json(Array.from({ length: 10 }, (_, i) => [{ date: `2026-12-${20 - i}`, rate_type: 'buying', usd: 4.1 }, { date: `2026-12-${20 - i}`, rate_type: 'middle', usd: 4.18 + i / 100, sgd: 3.21, eur: 4.47, cny: 0.624 }]).flat());
  if (url.includes('fuelprice')) return Response.json([{ date: '2026-12-31', series_type: 'change_weekly', ron95: 0 }, { date: '2026-12-31', series_type: 'level', ron95: 3.37, ron97: 3.7, diesel: 4.22, ron95_budi95: 1.99 }]);
  if (url.includes('weather/forecast')) return Response.json([{ location: { location_id: 'Ds058', location_name: 'X' }, date: '2026-12-31', min_temp: 23, max_temp: 31 }, { location: { location_id: 'Tn079', location_name: 'X' }, date: '2026-12-31', min_temp: 24, max_temp: 33, morning_forecast: 'Tiada hujan', afternoon_forecast: 'Ribut petir', night_forecast: 'Hujan', summary_forecast: 'Ribut petir', summary_when: 'Petang' }]);
  if (url.includes('weather/warning')) return Response.json([{ warning_issue: { issued: '2026-12-31T09:00:00', title_en: 'No Advisory', title_bm: 'Tiada Nasihat' }, valid_to: null }, { warning_issue: { issued: '2026-12-31T09:00:00', title_en: 'Strong Winds and Rough Seas Warning', title_bm: 'Amaran Angin Kencang dan Laut Bergelora' }, valid_to: '2027-01-02T23:59:00', text_en: 'SECTION B: SHIPPING Condore, Tioman', text_bm: 'BAHAGIAN B: Condore, Tioman' }, { warning_issue: { issued: '2026-12-31T09:00:00', title_en: 'Strong Winds and Rough Seas Warning', title_bm: 'Amaran Angin Kencang dan Laut Bergelora' }, valid_to: '2026-12-31T18:00:00', text_en: 'SECTION B: SHIPPING Condore, Tioman', text_bm: 'BAHAGIAN B: Condore, Tioman' }, { warning_issue: { issued: '2026-12-31T10:00:00', title_en: 'Thunderstorms Warning', title_bm: 'Amaran Ribut Petir' }, valid_from: '2026-12-31T10:00:00', valid_to: '2026-12-31T23:00:00' }, { warning_issue: { issued: '2026-12-20T10:00:00', title_en: 'Old' }, valid_to: '2026-12-20T13:00:00' }]);
  if (url.includes('waktusolat')) return Response.json({ zone: 'WLY01', year: 2026, month_number: 12, prayers: [{ day: 1, hijri: '1448-06-21', fajr: 1, syuruk: 2, dhuhr: 3, asr: 4, maghrib: 5, isha: 6 }] });
  if (url.includes('vanakkam')) return new Response('down', { status: 500 });
  feedCalls++;
  return new Response(rss(new URL(url).hostname.split('.').at(-2), 12, tickNow), { status: 200 });
};

let maxSub = 0, maxMs = 0;
for (let m = 0; m < 60; m++) {
  tickNow = T0 + m * 6e4; subreq = 0; const s = performance.now();
  const out = await W.tick(env, tickNow);
  maxSub = Math.max(maxSub, subreq); maxMs = Math.max(maxMs, performance.now() - s);
  for (const o of out.flat()) if (o && o.ok === false) console.log('market fail', o);
}
console.log('feeds', JSON.parse(fs.readFileSync('./feeds.json')).length, 'max subrequests in a minute', maxSub, 'max ms', maxMs.toFixed(1));
console.log('items', db.prepare('select count(*) n from items').get().n, 'fetch logs', db.prepare('select count(*) n from fetches').get().n, '(slim: only new or failed)');
const snap = JSON.parse(db.prepare('select body from snapshot').get().body);
console.log('snapshot built', snap.built_at, 'items', snap.items.length, 'first', JSON.stringify(snap.items[0]), 'markets', Object.keys(snap.markets).join(','), 'bytes', JSON.stringify(snap).length);
console.log('ringgit', JSON.stringify(snap.markets.ringgit.data.slice(-2)), 'weather KL', JSON.stringify(snap.markets.weather.data[0]), 'warnings', JSON.stringify(snap.markets.warnings.data.map((w) => [w.en, w.area_en, w.to])));

// Read address
const get = (h = {}, path = '/api/latest') => W.default.fetch(new Request('https://c.workers.dev' + path, { headers: h }), env);
let r = await get({ origin: 'https://sekilas.pages.dev' });
console.log('GET', r.status, r.headers.get('access-control-allow-origin'), r.headers.get('etag'), (await r.text()).length);
const etag = r.headers.get('etag');
r = await get({ origin: 'https://preview.sekilas.pages.dev', 'if-none-match': etag }); console.log('304?', r.status, r.headers.get('access-control-allow-origin'));
r = await get({ origin: 'https://evil.example' }); console.log('other site', r.status, r.headers.get('access-control-allow-origin'));
r = await W.default.fetch(new Request('https://c.workers.dev/api/latest', { method: 'OPTIONS', headers: { origin: 'https://sekilas.pages.dev' } }), env); console.log('OPTIONS', r.status, r.headers.get('access-control-allow-methods'));
r = await get({}, '/stats'); console.log('stats without key', r.status);
r = await get({}, '/stats?key=k'); console.log('stats with key', r.status);

// Clean-up: add old rows, run 19:07 to 19:09 UTC
const old = new Date(T0 - 40 * 864e5).toISOString(), oldLog = new Date(T0 - 5 * 864e5).toISOString();
const ins = db.prepare('INSERT INTO items (id,outlet,title,url,first_seen) VALUES (?,?,?,?,?)');
for (let i = 0; i < 4500; i++) ins.run('old' + i, 'nst', 't', 'u', old);
const insF = db.prepare('INSERT INTO fetches (outlet, at) VALUES (?,?)');
for (let i = 0; i < 2500; i++) insF.run('nst', oldLog);
const before = db.prepare('select count(*) n from items').get().n;
for (const m of [7, 8, 9]) console.log('clean-up', m, JSON.stringify((await W.tick(env, Date.parse('2026-12-31T19:0' + m + ':00Z'))).find((o) => o && 'logs' in o)));
console.log('items before', before, 'after', db.prepare('select count(*) n from items').get().n, 'old left', db.prepare("select count(*) n from items where id like 'old%'").get().n, 'old logs left', db.prepare('select count(*) n from fetches where at < ?').get(new Date(T0 - 3 * 864e5).toISOString()).n);

// Before Dec 31, full logs
db.exec('DELETE FROM fetches');
await W.tick(env, Date.parse('2026-12-28T03:01:00Z'));
console.log('logs on Dec 28 (full):', db.prepare('select count(*) n from fetches').get().n, 'of', JSON.parse(fs.readFileSync('./feeds.json')).filter((_, i) => i % 5 === 1).length, 'feeds in that slot');
