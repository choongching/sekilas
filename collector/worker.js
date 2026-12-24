// Sekilas collector v3 (Cloudflare Worker + D1, free plan).
// Runs every minute. Each run checks one fifth of the feeds, so every feed is checked every 5 minutes.
// Stores headline, link, outlet and times only. Never stores summaries or article text.
// v3 adds, on the same schedule (no new cron):
//   - market data (ringgit, fuel, weather, warnings, prayer times), fetched here so visitors never call those sources
//   - one ready-made snapshot every 5 minutes, built inside the database, handed out as is at GET /api/latest
//   - a nightly clean-up: headlines older than 30 days, feed logs older than 3 days
//   - slimmer feed logs from Dec 31: only checks that failed or found something new
// Private read-only views: /stats and /latest, both need ?key=STATS_KEY.

import FEEDS from './feeds.json';

const UA = 'Sekilas/0.3 (headline collector; headline and link only)';
const SLOTS = 5;
const MAX_ITEMS_PER_FEED = 80;   // keeps CPU low on big news sitemaps
const MAX_BYTES = 400_000;
const KEEP_HEADLINE_DAYS = 30;
const KEEP_LOG_DAYS = 3;
const CLEAN_BATCH = 2000;
const SLIM_LOGS_FROM = Date.parse('2026-12-31T00:00:00Z'); // full logs until the Dec 30 weekly measurement is done
const SNAPSHOT_HOURS = 30;
const SNAPSHOT_MAX = 2500;

// ---------- parsing ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export function clean(s) {
  if (!s) return '';
  s = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  s = s.replace(/<[^>]+>/g, '');
  s = s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
    return ENT[e.toLowerCase()] ?? m;
  });
  return s.replace(/\s+/g, ' ').trim();
}
function between(block, tag) {
  const open = block.indexOf('<' + tag);
  if (open < 0) return '';
  const gt = block.indexOf('>', open);
  if (gt < 0) return '';
  if (block[gt - 1] === '/') return '';
  const close = block.indexOf('</' + tag + '>', gt);
  if (close < 0) return '';
  return block.slice(gt + 1, close);
}
function blocks(text, tag, max) {
  // Finds <tag> or <tag ...> blocks with one forward scan (no rescans of the whole text).
  const out = []; const open = '<' + tag; const close = '</' + tag + '>'; let i = 0;
  while (out.length < max) {
    let a = text.indexOf(open, i);
    while (a >= 0) { const c = text[a + open.length]; if (c === '>' || c === ' ' || c === '\n' || c === '\t') break; a = text.indexOf(open, a + 1); }
    if (a < 0) break;
    const b = text.indexOf(close, a);
    if (b < 0) break;
    out.push(text.slice(a, b)); i = b + close.length;
  }
  return out;
}
export function parseFeed(text) {
  // v2: look further into the file. Some news sitemaps start with a long style sheet or comment block,
  // can push the <urlset> tag past the first 1,500 characters. This may be why Buletin TV3 showed "not a feed".
  const head = text.slice(0, 8000).toLowerCase();
  if (head.includes('<sitemapindex')) {
    const first = clean(between(text, 'loc'));
    return first ? { index: first } : null;
  }
  const items = [];
  if (head.includes('<rss') || head.includes('<rdf:rdf')) {
    for (const b of blocks(text, 'item', MAX_ITEMS_PER_FEED)) {
      items.push({ title: clean(between(b, 'title')), link: clean(between(b, 'link')) || clean(between(b, 'guid')), date: clean(between(b, 'pubDate') || between(b, 'dc:date')) });
    }
  } else if (head.includes('<feed')) {
    for (const b of blocks(text, 'entry', MAX_ITEMS_PER_FEED)) {
      const m = b.match(/<link[^>]*href="([^"]+)"/i);
      items.push({ title: clean(between(b, 'title')), link: m ? m[1] : '', date: clean(between(b, 'published') || between(b, 'updated')) });
    }
  } else if (head.includes('<urlset')) {
    for (const b of blocks(text, 'url', MAX_ITEMS_PER_FEED)) {
      items.push({ title: clean(between(b, 'news:title')), link: clean(between(b, 'loc')), date: clean(between(b, 'news:publication_date') || between(b, 'lastmod')), feedLang: clean(between(b, 'news:language')) });
    }
  } else return null;
  return items.filter((i) => i.title && i.link);
}

// ---------- language guess ----------
const MS = new Set('dan yang untuk dengan tidak kerajaan akan ini itu dari kepada telah oleh bagi selepas negeri warga polis mahkamah ke di pada adalah kerana bukan sudah juga lagi masih mahu boleh perlu tahun hari ribu juta rakyat menteri negara undang-undang lelaki wanita kanak-kanak ditahan didakwa maut cedera banjir harga mesyuarat tak saya kami mereka dia baru beri jadi buat terima minta isu parti calon pilihan raya sekolah pelajar guru jalan raya kemalangan'.split(' '));
const EN = new Set('the and of to in for with after over says said from on at is are was will be by as new more than amid into up out about who what how why its his her their has have not but report police court minister government state people says says'.split(' '));
export function guessLang(s) {
  if (/[\u0B80-\u0BFF]/.test(s)) return 'ta';
  if (/[\u4E00-\u9FFF]/.test(s)) return 'zh';
  let ms = 0, en = 0;
  for (const w of s.toLowerCase().split(/[^a-z\-]+/)) { if (MS.has(w)) ms++; if (EN.has(w)) en++; }
  if (/\b(meN|ber|di|ter|pe)\w+(kan|an|i)\b/i.test(s)) ms += 0.5; // common Malay affixes
  if (ms > en) return 'ms';
  if (en > ms) return 'en';
  return '?';
}

// ---------- links and times ----------
export function cleanUrl(u) {
  try {
    const x = new URL(u);
    x.hash = '';
    for (const k of [...x.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mod$|ref$|amp$)/i.test(k)) x.searchParams.delete(k);
    x.hostname = x.hostname.toLowerCase();
    return x.toString();
  } catch { return u.trim(); }
}
async function hashId(s) {
  const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 10).map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function fixTime(raw, nowMs) {
  const t = Date.parse(raw);
  if (Number.isNaN(t)) return { iso: null, fix: 0 };
  const ahead = t - nowMs;
  if (ahead > 15 * 60e3) {
    // Seen in the census: Malaysia time (UTC+8) labelled as GMT, so items look 8 hours in the future.
    if (ahead < 8 * 36e5 + 15 * 60e3) return { iso: new Date(t - 8 * 36e5).toISOString(), fix: 1 };
    return { iso: new Date(t).toISOString(), fix: 2 };
  }
  return { iso: new Date(t).toISOString(), fix: 0 };
}

// ---------- one feed ----------
async function readCapped(res) {
  const reader = res.body.getReader(); const chunks = []; let n = 0;
  while (n < MAX_BYTES) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); n += value.length; }
  try { reader.cancel(); } catch {}
  const buf = new Uint8Array(Math.min(n, MAX_BYTES)); let o = 0;
  for (const c of chunks) { const take = Math.min(c.length, buf.length - o); buf.set(c.subarray(0, take), o); o += take; if (o >= buf.length) break; }
  return new TextDecoder().decode(buf);
}

export async function collectFeed(env, feed, now = Date.now()) {
  const started = Date.now();
  const at = new Date(now).toISOString();
  let status = 0, items = [], error = null, fresh = 0;
  try {
    const res = await fetch(feed.url, { headers: { 'user-agent': UA, accept: 'application/rss+xml, application/xml, text/xml, */*;q=0.5' }, cf: { cacheTtl: 60 } });
    status = res.status;
    if (!res.ok) {
      // v2: note who refused, so we can tell a deliberate bot block from a broken address.
      const h = (k) => res.headers.get(k);
      const why = [h('server') && 'server=' + h('server'), h('cf-mitigated') && 'cf-mitigated=' + h('cf-mitigated'), h('x-deny-reason')].filter(Boolean).join(' ');
      throw new Error('HTTP ' + res.status + (why ? ' ' + why : ''));
    }
    let text = await readCapped(res);
    let parsed = parseFeed(text);
    if (parsed && parsed.index) {
      // A sitemap index points to the real sitemap. Follow it once.
      const res2 = await fetch(parsed.index, { headers: { 'user-agent': UA, accept: 'application/xml, text/xml, */*;q=0.5' }, cf: { cacheTtl: 60 } });
      status = res2.status;
      if (!res2.ok) throw new Error('HTTP ' + res2.status + ' on index child');
      text = await readCapped(res2);
      parsed = parseFeed(text);
      if (parsed && parsed.index) parsed = null;
    }
    if (!parsed) throw new Error('not a feed: ' + text.slice(0, 120).replace(/\s+/g, ' '));
    items = parsed;
    const rows = [];
    for (const it of items) {
      const url = cleanUrl(it.link);
      rows.push({ id: await hashId(url), url, ...it });
    }
    const known = new Set();
    for (let i = 0; i < rows.length; i += 90) {
      const part = rows.slice(i, i + 90);
      const q = `SELECT id FROM items WHERE id IN (${part.map(() => '?').join(',')})`;
      const r = await env.DB.prepare(q).bind(...part.map((x) => x.id)).all();
      for (const row of r.results) known.add(row.id);
    }
    const stmts = [];
    for (const r of rows) {
      if (known.has(r.id)) continue;
      known.add(r.id);
      const t = fixTime(r.date, now);
      stmts.push(env.DB.prepare('INSERT OR IGNORE INTO items (id, outlet, title, url, lang, feed_lang, published_at, raw_published, tz_fix, first_seen) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .bind(r.id, feed.id, r.title.slice(0, 400), r.url.slice(0, 1000), guessLang(r.title), r.feedLang || null, t.iso, r.date || null, t.fix, at));
    }
    fresh = stmts.length;
    if (stmts.length) await env.DB.batch(stmts);
  } catch (e) {
    error = String(e.message || e).slice(0, 200);
  }
  if (now < SLIM_LOGS_FROM || error || fresh > 0) {
    await env.DB.prepare('INSERT INTO fetches (outlet, at, status, ms, items, new_items, error) VALUES (?,?,?,?,?,?,?)')
      .bind(feed.id, at, status, Date.now() - started, items.length, fresh, error).run();
  }
  return { outlet: feed.id, status, items: items.length, fresh, error };
}

export async function runSlot(env, minute, now = Date.now()) {
  const slot = minute % SLOTS;
  const mine = FEEDS.filter((_, i) => i % SLOTS === slot);
  return Promise.all(mine.map((f) => collectFeed(env, f, now)));
}


// ---------- tables added in v3 (created on first run, so no extra setup step) ----------
let ready = false;
async function ensureTables(env) {
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, body TEXT NOT NULL, at TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS snapshot (id INTEGER PRIMARY KEY, built_at TEXT NOT NULL, body TEXT NOT NULL)'),
  ]);
  ready = true;
}

// ---------- market data ----------
// Each source is fetched on its own minute, kept small, and saved as one row in `meta`.
// If a source fails, the last good copy stays, and its `at` time shows how old it is.
const DGM = 'https://api.data.gov.my';
const CITIES = [
  ['KL', 'Kuala Lumpur'], ['Penang', 'Pulau Pinang'], ['JB', 'Johor Bahru'], ['Kuching', 'Kuching'], ['KK', 'Kota Kinabalu'],
];
async function getJson(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' } });
  if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + url);
  return res.json();
}
export const MARKETS = {
  // BNM 5 pm middle rates, last 8 trading days, 4 currencies the page shows.
  async ringgit() {
    const rows = await getJson(`${DGM}/data-catalogue?id=exchangerates_daily_1700&sort=-date&limit=30`);
    return rows.filter((r) => r.rate_type === 'middle').slice(0, 8).reverse()
      .map((r) => ({ date: r.date, usd: r.usd, sgd: r.sgd, eur: r.eur, cny: r.cny }));
  },
  // Weekly pump prices, last 6 weeks.
  async fuel() {
    const rows = await getJson(`${DGM}/data-catalogue?id=fuelprice&sort=-date&limit=14`);
    return rows.filter((r) => r.series_type === 'level').slice(0, 6).reverse()
      .map((r) => ({ date: r.date, ron95: r.ron95, ron97: r.ron97, diesel: r.diesel, budi95: r.ron95_budi95 }));
  },
  // Today and tomorrow for 5 cities. Prefers the town record over district or state ones.
  async weather() {
    const out = [];
    for (const [label, name] of CITIES) {
      const rows = await getJson(`${DGM}/weather/forecast?contains=${encodeURIComponent(name)}@location__location_name&sort=date&limit=21`);
      const pick = (id) => rows.filter((r) => String(r.location?.location_id || '').startsWith(id));
      const mine = pick('Tn').length ? pick('Tn') : pick('St').length ? pick('St') : rows;
      out.push({ label, days: mine.slice(0, 2).map((r) => ({ date: r.date, min: r.min_temp, max: r.max_temp, am: r.morning_forecast, pm: r.afternoon_forecast, night: r.night_forecast, summary: r.summary_forecast, when: r.summary_when })) });
    }
    return out;
  },
  // Warnings in force now, titles and times only.
  async warnings() {
    const rows = await getJson(`${DGM}/weather/warning?limit=20`);
    const now = Date.now();
    const kept = new Map();
    for (const r of rows) {
      const en = r.warning_issue?.title_en || '', ms = r.warning_issue?.title_bm || '';
      if (/no advisory|tiada nasihat/i.test(en + ' ' + ms)) continue; // "no storm right now", not a warning
      if (r.valid_to && Date.parse(r.valid_to + '+08:00') <= now) continue;
      const w = { en, ms, issued: r.warning_issue?.issued, from: r.valid_from, to: r.valid_to, ...warningPlaces(en, r.text_en || '', r.text_bm || '') };
      // The same warning is often listed twice with different end times; keep the one that lasts longest.
      const key = en + '|' + w.area_en;
      const had = kept.get(key);
      if (!had || String(w.to || '') > String(had.to || '')) kept.set(key, w);
    }
    return [...kept.values()].sort((a, b) => String(b.issued).localeCompare(String(a.issued))).slice(0, 6);
  },
  // JAKIM prayer times for KL and Putrajaya (zone WLY01) for this month, through waktusolat.app.
  async solat() {
    const r = await getJson('https://api.waktusolat.app/v2/solat/WLY01');
    return { zone: r.zone, year: r.year, month: r.month_number, days: (r.prayers || []).map((p) => [p.day, p.hijri, p.fajr, p.syuruk, p.dhuhr, p.asr, p.maghrib, p.isha]) };
  },
};

// ---------- weather warning places ----------
// MetMalaysia writes each warning as one long text. The page shows a short, plain "where" line,
// and keeps a trimmed copy of the full text for anyone who taps to read more.
const STATES = [
  ['Perlis', /\bPerlis\b/i], ['Kedah', /\bKedah\b/i], ['Penang', /\b(Pulau Pinang|Penang)\b/i], ['Perak', /\bPerak\b/i],
  ['Kelantan', /\bKelantan\b/i], ['Terengganu', /\bTerengganu\b/i], ['Pahang', /\bPahang\b/i], ['Selangor', /\bSelangor\b/i],
  ['Kuala Lumpur', /\b(W\.?\s?P\.?\s*)?Kuala Lumpur\b/i], ['Putrajaya', /\bPutrajaya\b/i], ['Negeri Sembilan', /\b(N\.|Negeri)\s*Sembilan\b/i],
  ['Melaka', /\b(Melaka|Malacca)\b(?!\s*Strait)/i], ['Johor', /\bJohor\b/i], ['Sabah', /\bSabah\b/i], ['Sarawak', /\bSarawak\b/i], ['Labuan', /\bW\.?\s?P\.?\s*Labuan\b/i],
];
// MetMalaysia's shipping areas, grouped into the seas most readers know.
const SEAS = [
  [/\b(Condore|Samui|Tioman|Bunguran|Reef North|Reef South|Layang-Layang)\b/i, 'South China Sea', 'Laut China Selatan'],
  [/\b(Straits? of Melaka|Selat Melaka|Straits? of Malacca)\b/i, 'Straits of Melaka', 'Selat Melaka'],
  [/\b(Sulu|Palawan)\b/i, 'Sulu Sea', 'Laut Sulu'],
  [/\b(Labuan|Tawau|Sandakan|Kudat)\b/i, 'waters off Sabah', 'perairan Sabah'],
];
const squash = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t; };
export function warningPlaces(title, textEn, textMs) {
  const sea = /sea|laut/i.test(title);
  let area_en = '', area_ms = '';
  if (sea) {
    const seas = SEAS.filter(([re]) => re.test(textEn) || re.test(textMs));
    area_en = seas.map((x) => x[1]).join(', ');
    area_ms = seas.map((x) => x[2]).join(', ');
    if (area_en) { area_en = 'At sea: ' + area_en; area_ms = 'Di laut: ' + area_ms; }
  } else {
    const found = STATES.map(([name, re]) => [name, textEn.search(re)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]).map(([n]) => n);
    area_en = area_ms = found.join(', ');
  }
  return { area_en, area_ms, text_en: squash(textEn, 700), text_ms: squash(textMs, 700) };
}

// UTC minute of the hour each job runs on. Feeds still run every minute alongside.
const MARKET_MINUTE = { ringgit: 11, fuel: 21, weather: 31, solat: 51 };
export async function runMarket(env, name, now = Date.now()) {
  try {
    const data = await MARKETS[name]();
    await env.DB.prepare('INSERT INTO meta (key, body, at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET body = excluded.body, at = excluded.at')
      .bind(name, JSON.stringify(data), new Date(now).toISOString()).run();
    return { name, ok: true };
  } catch (e) {
    return { name, ok: false, error: String(e.message || e).slice(0, 200) };
  }
}

// ---------- snapshot ----------
// Built entirely inside SQLite (no Worker CPU): latest headlines plus every market row, as one JSON text.
// Items are [outlet, title, url, time, lang], newest first.
export async function buildSnapshot(env, now = Date.now()) {
  const built = new Date(now).toISOString();
  const since = new Date(now - SNAPSHOT_HOURS * 36e5).toISOString();
  await env.DB.prepare(`INSERT INTO snapshot (id, built_at, body)
    SELECT 1, ?1, json_object(
      'v', 1, 'built_at', ?1,
      'items', json(coalesce((SELECT json_group_array(json_array(outlet, title, url, coalesce(published_at, first_seen), lang))
                FROM (SELECT * FROM items WHERE first_seen >= ?2 ORDER BY first_seen DESC LIMIT ?3)), '[]')),
      'markets', json(coalesce((SELECT json_group_object(key, json_object('at', at, 'data', json(body))) FROM meta), '{}')))
    ON CONFLICT(id) DO UPDATE SET built_at = excluded.built_at, body = excluded.body`).bind(built, since, SNAPSHOT_MAX).run();
  return built;
}

// ---------- nightly clean-up ----------
// 3 am in Malaysia (19:00 UTC), minutes 7 to 9: up to 2,000 rows a table each minute, oldest first.
export async function cleanUp(env, now = Date.now()) {
  const oldItems = new Date(now - KEEP_HEADLINE_DAYS * 864e5).toISOString();
  const oldLogs = new Date(now - KEEP_LOG_DAYS * 864e5).toISOString();
  const [a, b] = await env.DB.batch([
    env.DB.prepare('DELETE FROM items WHERE rowid IN (SELECT rowid FROM items WHERE first_seen < ? ORDER BY first_seen LIMIT ?)').bind(oldItems, CLEAN_BATCH),
    env.DB.prepare('DELETE FROM fetches WHERE id IN (SELECT id FROM fetches WHERE at < ? ORDER BY id LIMIT ?)').bind(oldLogs, CLEAN_BATCH),
  ]);
  return { items: a?.meta?.changes ?? 0, logs: b?.meta?.changes ?? 0 };
}

// ---------- one scheduled minute ----------
export async function tick(env, now) {
  await ensureTables(env);
  const d = new Date(now); const m = d.getUTCMinutes(); const h = d.getUTCHours();
  const jobs = [runSlot(env, m, now)];
  for (const [name, at] of Object.entries(MARKET_MINUTE)) if (m === at) jobs.push(runMarket(env, name, now));
  if (m % 15 === 6) jobs.push(runMarket(env, 'warnings', now));
  if (h === 19 && m >= 7 && m <= 9) jobs.push(cleanUp(env, now));
  const out = await Promise.all(jobs);
  // Rebuild after this minute's feeds and markets are saved, so the snapshot is never older than 5 minutes.
  if (m % 5 === 4) await buildSnapshot(env, now);
  return out;
}

// ---------- public read address ----------
// GET /api/latest hands out the snapshot as is. It answers 304 when the page already has this one.
// Only the Sekilas page (and its preview addresses) may read it from a browser.
function allowOrigin(req, env) {
  const o = req.headers.get('origin');
  if (!o) return null;
  const host = (env.PAGE_HOST || 'sekilas.pages.dev').toLowerCase();
  try {
    const u = new URL(o);
    const h = u.hostname.toLowerCase();
    if (u.protocol === 'https:' && (h === host || h.endsWith('.' + host))) return o;
    if (u.protocol === 'http:' && (h === 'localhost' || h === '127.0.0.1')) return o;
  } catch {}
  return null;
}
async function latestSnapshot(req, env) {
  const origin = allowOrigin(req, env);
  const base = { 'cache-control': 'public, max-age=60', 'x-robots-tag': 'noindex', vary: 'Origin' };
  if (origin) Object.assign(base, { 'access-control-allow-origin': origin, 'access-control-expose-headers': 'ETag' });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...base, 'access-control-allow-methods': 'GET', 'access-control-allow-headers': 'If-None-Match', 'access-control-max-age': '86400' } });
  const head = await env.DB.prepare('SELECT built_at FROM snapshot WHERE id = 1').first();
  if (!head) return new Response(JSON.stringify({ v: 1, built_at: null, items: [], markets: {} }), { headers: { ...base, 'content-type': 'application/json; charset=utf-8' } });
  const etag = '"' + head.built_at + '"';
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: { ...base, etag } });
  const row = await env.DB.prepare('SELECT body FROM snapshot WHERE id = 1').first();
  return new Response(row.body, { headers: { ...base, etag, 'content-type': 'application/json; charset=utf-8' } });
}

// ---------- private read-only views ----------
function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
async function stats(env) {
  const since = new Date(Date.now() - 24 * 36e5).toISOString();
  const per = await env.DB.prepare(`SELECT outlet, COUNT(*) AS total, SUM(first_seen >= ?) AS last24h, SUM(tz_fix = 1) AS tz_fixed, SUM(tz_fix = 2) AS future, MAX(first_seen) AS newest FROM items GROUP BY outlet ORDER BY last24h DESC`).bind(since).all();
  const langs = await env.DB.prepare(`SELECT lang, COUNT(*) AS n FROM items GROUP BY lang`).all();
  const fails = await env.DB.prepare(`SELECT outlet, COUNT(*) AS checks, SUM(error IS NOT NULL) AS failed, MAX(at) AS last_check, (SELECT f2.error FROM fetches f2 WHERE f2.outlet = fetches.outlet ORDER BY f2.id DESC LIMIT 1) AS last_error FROM fetches WHERE at >= ? GROUP BY outlet`).bind(since).all();
  const first = await env.DB.prepare(`SELECT MIN(first_seen) AS started FROM items`).first();
  return { started: first?.started, outlets: per.results, langs: langs.results, checks24h: fails.results };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(tick(env, event.scheduledTime));
  },
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/latest' && (req.method === 'GET' || req.method === 'OPTIONS')) return latestSnapshot(req, env);
    if (!env.STATS_KEY || u.searchParams.get('key') !== env.STATS_KEY) return new Response('Not found', { status: 404 });
    if (u.pathname === '/stats') return json(await stats(env));
    if (u.pathname === '/latest') {
      const limit = Math.min(Number(u.searchParams.get('limit') || 50), 200);
      const r = await env.DB.prepare('SELECT outlet, lang, title, url, published_at, first_seen, tz_fix FROM items ORDER BY first_seen DESC LIMIT ?').bind(limit).all();
      return json(r.results);
    }
    return new Response('Not found', { status: 404 });
  },
};
