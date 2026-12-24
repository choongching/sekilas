// How each headline row is labelled on the page: desk (column), language, source name and age.
import { cleanHeadline } from './clean.js';

export const DESKS = [
  ['politics', 'Politics'], ['nation', 'Nation'], ['business', 'Business & markets'], ['world', 'World'],
  ['sport', 'Sport'], ['lifestyle', 'Entertainment & life'], ['tech', 'Tech & motoring'],
];

// Short names that fit a dense column. Full names show on hover.
export const SHORT = {
  bernama: 'Bernama', malaysiakini: 'Malaysiakini', fmt: 'FMT', malaymail: 'Malay Mail', nst: 'NST', thesun: 'theSun',
  focusmalaysia: 'Focus Malaysia', businesstoday: 'Business Today', thevibes: 'The Vibes', borneopost: 'Borneo Post', says: 'SAYS',
  lowyat: 'Lowyat', paultan: 'Paul Tan', bharian: 'Berita Harian', hmetro: 'Harian Metro', utusan: 'Utusan', kosmo: 'Kosmo',
  astroawani: 'Astro Awani', buletintv3: 'Buletin TV3', beritartm: 'Berita RTM', malaysiagazette: 'MalaysiaGazette',
  harakah: 'Harakah', seehua: '诗华日报', guangming: '光明日报', makkalosai: 'Makkal Osai', vanakkam: 'Vanakkam Malaysia',
};

// Outlets that only cover one desk.
const OUTLET_DESK = { lowyat: 'tech', paultan: 'tech', businesstoday: 'business', focusmalaysia: 'business' };

// Words in the link's path that name a desk. First match wins.
const PATH_DESK = [
  [/\/(sport|sports|sukan|arena|football|bola)\b/i, 'sport'],
  [/\/(business|bisnes|corporate|money|markets?|ekonomi|economy|property|hartanah)\b/i, 'business'],
  [/\/(world|world-news|global|dunia|antarabangsa|international|asia)\b/i, 'world'],
  [/\/(lifestyle|hiburan|groove|entertainment|showbiz|selebriti|food-beverage|travel|gaming|rencana|gaya)\b/i, 'lifestyle'],
  [/\/(tech|technology|teknologi|gadget|motoring|automotif|cars?)\b/i, 'tech'],
  [/\/(politics|politik)\b/i, 'politics'],
];

// Words in the headline that mean politics. Checked after the path, because most outlets file politics under "nation".
const POLITICS = /\b(UMNO|PAS|PKR|DAP|Bersatu|Amanah|MCA|MIC|BN|PH|PN|GPS|GRS|PRU\s?\d+|GE\s?\d+|Parliament|Parlimen|Dewan Rakyat|Dewan Negara|Cabinet|Kabinet|minister|menteri|Anwar|Zahid|Muhyiddin|Hadi|MADANI|ADUN|assembly|DUN|election|pilihan raya|snap poll|deputy PM|TPM|Speaker|MB|Menteri Besar|unity government|kerajaan perpaduan|resign|letak jawatan|sworn in|angkat sumpah)\b/i;

export function deskFor(item, sectionHint) {
  if (sectionHint) return sectionHint;
  if (OUTLET_DESK[item.outlet]) return OUTLET_DESK[item.outlet];
  const path = (() => { try { return new URL(item.url).pathname; } catch { return ''; } })();
  for (const [re, desk] of PATH_DESK) if (re.test(path)) return desk;
  if (POLITICS.test(item.title)) return 'politics';
  return 'nation';
}

// Language comes from the outlet. Only outlets that publish in two languages are worked out per headline.
const OUTLET_LANG = { fmt: null, says: null };
export function langFor(item, feedLang) {
  if (OUTLET_LANG[item.outlet] === undefined && feedLang && !feedLang.includes('+')) return feedLang;
  const path = (() => { try { return new URL(item.url).pathname; } catch { return ''; } })();
  if (item.outlet === 'fmt') return /\/bahasa\//.test(path) ? 'ms' : 'en';
  if (/[\u0B80-\u0BFF]/.test(item.title)) return 'ta';
  if (/[\u4E00-\u9FFF]/.test(item.title)) return 'zh';
  const words = item.title.toLowerCase().match(/\p{L}+/gu) || [];
  const ms = words.filter((w) => MALAY.has(w)).length;
  if (ms >= 2 || (ms === 1 && words.length <= 6)) return 'ms';
  if (item.lang && item.lang !== '?') return item.lang;
  return (feedLang || 'en').split('+')[0];
}
// Common Malay words that rarely appear in English headlines.
const MALAY = new Set(('dan yang di ke dari untuk dengan tidak akan ini itu pada oleh bagi kerana selepas sebelum dalam atas bawah ' +
  'kerajaan menteri timbalan perdana rakyat negara negeri polis mahkamah ditahan didakwa dibenar diminta jangan perlu bakal ' +
  'terus tiada lagi baharu kini masih belum sudah boleh mahu hari tahun bulan esok semalam percuma harga tarik sokongan letak jawatan').split(' '));

// Age shown in the row, like Agate: "now", "4m", "2h", "1d". Hover shows the Malaysia time.
export function ageLabel(item, now = Date.now()) {
  let t = Date.parse(item.published_at || '') || Date.parse(item.first_seen);
  if (t > now + 5 * 60e3) t = Date.parse(item.first_seen); // still in the future after the time fix
  const m = Math.max(0, Math.round((now - t) / 60e3));
  const label = m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`;
  const myt = new Date(t).toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return { label, minutes: m, myt };
}

export function toRow(item, feedLang, now) {
  const c = cleanHeadline(item.title);
  const age = ageLabel(item, now);
  return {
    text: c.text, labels: c.labels, hide: c.hide || (age.minutes > 48 * 60 ? 'older than 48 hours' : null),
    desk: deskFor(item, c.section), lang: langFor(item, feedLang), source: SHORT[item.outlet] || item.outlet,
    age: age.label, time: age.myt, url: item.url,
  };
}
