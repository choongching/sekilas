// Headline cleaner for the Malaysia news site.
// Runs when headlines are shown, not when they are collected, so the raw text stays in the database
// and the rules can change later. Returns the clean headline plus small labels pulled out of it.

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', middot: '·', bull: '•', copy: '©', reg: '®', trade: '™',
  eacute: 'é', egrave: 'è', aacute: 'á', agrave: 'à', uuml: 'ü', ouml: 'ö', auml: 'ä', ccedil: 'ç', ntilde: 'ñ', deg: '°' };

export function decodeEntities(s) {
  // Loop twice to catch double-encoded text such as &amp;#039;
  for (let i = 0; i < 2; i++) {
    s = s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') {
        const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
      }
      const v = NAMED[e.toLowerCase()];
      return v === undefined ? m : v;
    });
  }
  return s;
}

// Windows-1252 characters that stand in for bytes 0x80-0x9f when UTF-8 was read the wrong way.
const CP1252 = Object.fromEntries([...'€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'].map((c, i) => [c, [0x80,0x82,0x83,0x84,0x85,0x86,0x87,0x88,0x89,0x8a,0x8b,0x8c,0x8e,0x91,0x92,0x93,0x94,0x95,0x96,0x97,0x98,0x99,0x9a,0x9b,0x9c,0x9e,0x9f][i]]));

// Mis-decoded UTF-8 (for example "â€™" in place of ’). Only repaired when the pattern is unmistakable.
function fixMojibake(s) {
  return s.replace(/[ÃÂâ][\u0080-\u00bf€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]{1,3}/g, (m) => repairRun(m));
}
function repairRun(s) {
  try {
    const bytes = Uint8Array.from([...s].map((c) => { const n = CP1252[c] ?? c.charCodeAt(0); if (n > 255) throw 0; return n; }));
    const fixed = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return fixed;
  } catch { return s; }
}

const LABELS = [
  // [label, regex], tested at the start and end of the headline
  ['video', /^\s*[\[(]\s*(video|watch|tonton|视频)\s*[\])]\s*:?\s*/i],
  ['video', /\s*[\[(]\s*(video|watch|tonton|视频)\s*[\])]\s*$/i],
  ['video', /^\s*(video|watch|tonton)\s*:\s*/i],
  ['breaking', /^\s*[\[(]\s*(breaking|terkini|breaking news|突发)\s*[\])]\s*:?\s*/i],
  ['breaking', /^\s*(breaking|breaking news)\s*:\s*/i],
  ['live', /^\s*[\[(]\s*(live|langsung)\s*[\])]\s*:?\s*/i],
  ['photos', /^\s*[\[(]\s*(photos?|gambar|foto)\s*[\])]\s*:?\s*/i],
  ['photos', /\s*[\[(]\s*(photos?|gambar|foto)\s*[\])]\s*$/i],
];

// Section words that some outlets put in front of the headline, like Bernama's "World : " or NST's "#SHOWBIZ: "
const PREFIX_SECTIONS = {
  world: 'world', dunia: 'world', general: null, am: null, politics: 'politics', politik: 'politics', business: 'business',
  bisnes: 'business', ekonomi: 'business', sports: 'sport', sport: 'sport', sukan: 'sport', showbiz: 'lifestyle', hiburan: 'lifestyle',
  lifestyle: 'lifestyle', tech: 'tech', technology: 'tech', crime: 'nation', jenayah: 'nation', nation: 'nation', nasional: 'nation',
};

// Words that stay in capitals when an ALL CAPS headline is turned into normal case.
const ACRONYMS = new Set(('PM TPM DPM MB ADUN UMNO PAS PKR DAP BN PH PN GPS GRS MCA MIC SPRM MACC PDRM JPN JPJ LHDN KWSP EPF SOCSO PERKESO ' +
  'RTM TV3 KLIA KL JB SG US UK UN EU ASEAN MADANI RON95 RON97 RM USD SGD GE16 PRU16 MOU IPO FBM KLCI ATM TUDM TLDM MAF KKM MOH ' +
  'MOE KPM SST GST OPR BNM PLUS LRT MRT KTM ECRL RTS EKVE NSM CEO AI EV TNB TM SPAD MCMC JAKIM AG IGP RMAF NGO DUN').split(' '));
const MONTHS = /^(jan|feb|mar|apr|jun|jul|aug|ogo|sep|sept|oct|okt|nov|dec|dis|januari|februari|mac|april|mei|jun|julai|ogos|september|oktober|november|disember|january|february|march|may|june|july|august|october|december)$/i;

function isShouty(s) {
  const letters = s.match(/\p{L}/gu) || [];
  const cased = letters.filter((c) => c.toLowerCase() !== c.toUpperCase());
  if (cased.length < 12) return false;
  return cased.filter((c) => c === c.toUpperCase()).length / cased.length > 0.85;
}

function calmDown(s) {
  let first = true;
  return s.split(/(\s+)/).map((w) => {
    if (/^\s+$/.test(w)) return w;
    const core = w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');
    let out;
    if (ACRONYMS.has(core.toUpperCase()) || /\d/.test(core)) out = w;
    else if (MONTHS.test(core)) out = w.toLowerCase().replace(/\p{L}/u, (c) => c.toUpperCase());
    else out = w.toLowerCase();
    if (first && /\p{L}/u.test(out)) { out = out.replace(/\p{L}/u, (c) => c.toUpperCase()); first = false; }
    if (/[:.!?]$/.test(w)) first = true;
    return out;
  }).join('');
}

// Straight quotes to curly ones, so 'lame duck' and Let's look the same across outlets.
function curlyQuotes(s) {
  return s
    .replace(/(^|[\s(\[“‘—–-])"(?=\S)/g, '$1“').replace(/"/g, '”')
    .replace(/(\p{L}|\d)'(?=\p{L}|\s|$|[,.;:!?])/gu, '$1’') // Let's, Malaysia's, Members'
    .replace(/(^|[\s(\[“—–-])'(?=\S)/g, '$1‘')
    .replace(/'/g, '’');
}

export function cleanHeadline(raw, { sourceName } = {}) {
  const labels = new Set();
  let section = null;
  let s = String(raw ?? '');
  s = s.replace(/<!\[CDATA\[|\]\]>/g, '');
  s = decodeEntities(s);
  s = s.replace(/<[^>]{1,200}>/g, ' ');        // stray HTML tags
  s = fixMojibake(s);
  s = s.replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, ''); // invisible characters (keeps Tamil's ZWJ use rare enough to ignore)
  s = s.replace(/[\u00a0\s]+/g, ' ').trim();

  for (let pass = 0; pass < 2; pass++) {
    for (const [label, re] of LABELS) if (re.test(s)) { labels.add(label); s = s.replace(re, ' ').trim(); }
    const pre = s.match(/^#?([A-Za-z]{2,12})\s*:\s+/);
    if (pre && Object.hasOwn(PREFIX_SECTIONS, pre[1].toLowerCase()) && (pre[0].includes('#') || /\s:\s/.test(pre[0]) || pre[1] === pre[1].toUpperCase())) {
      section = PREFIX_SECTIONS[pre[1].toLowerCase()] ?? section;
      s = s.slice(pre[0].length).trim();
    }
  }

  if (sourceName) { // "Headline - Outlet Name" or "Headline | Outlet Name"
    const esc = sourceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`\\s+[-–—|]\\s+${esc}$`, 'i'), '');
  }

  s = s.replace(/\s*[-–—:|,]+\s*$/, '');            // dangling dash or colon at the end
  s = s.replace(/([\p{L}\p{M}])([!?])(?=\p{L})/gu, '$1$2 '); // missing space after ! or ?
  s = s.replace(/\s+-\s+/g, ' – ');                  // spaced hyphen to a proper dash (keeps 24-30 and AI-generated)
  s = s.replace(/\s*–\s*/g, (m) => (m.trim() === '–' && /\s/.test(m) ? ' – ' : m));
  s = s.replace(/\.{3}/g, '…').replace(/\s+([,.;:!?])(?=\s|$)/g, '$1');
  if (isShouty(s)) { s = calmDown(s); labels.add('was_caps'); }
  s = curlyQuotes(s);
  s = s.replace(/ {2,}/g, ' ').trim();

  const hide = hideReason(s, raw);
  return { text: s, labels: [...labels], section, hide };
}

const ROUNDUP = /(top headlines|news@\d|berita utama hari ini|ringkasan berita|today in pictures|live updates?:|^live:|horoscope|horoskop|crossword)/i;
const PROMO = /(sponsored|advertorial|\bpromo code\b|\bgiveaway\b|\bstand a chance to win\b|\bfor just \d+ hours\b|\bbaucar percuma\b)/i;

function hideReason(s, raw) {
  if (!s || s.length < 12) return 'too short';
  if (/\uFFFD/.test(s)) return 'broken characters';
  if ((s.match(/[^\p{L}\p{N}\p{M}\s.,:;!?'’‘“”"()\-–—&%$@#/+…·•°₹€£¥]/gu) || []).length > 4) return 'too many symbols';
  if (ROUNDUP.test(s)) return 'roundup or bulletin';
  if (PROMO.test(s) || PROMO.test(String(raw))) return 'promotion';
  return null;
}
