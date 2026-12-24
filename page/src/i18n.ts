// Interface language (English or Bahasa Malaysia), using i18next. Only the page's own words change; headlines stay as published.
// English text is its own key, so a missing Malay line falls back to English.
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const ms: Record<string, string> = {
  'As of {{when}}': 'Setakat {{when}}',
  'When these headlines were collected, in Malaysia time': 'Masa tajuk berita ini dikumpul, waktu Malaysia',
  'Interface language': 'Bahasa antara muka',
  'Headlines in': 'Tajuk dalam',
  'Show headlines written in': 'Tunjuk tajuk berita dalam',
  'All languages': 'Semua bahasa', English: 'Inggeris', Malay: 'Melayu', Chinese: 'Cina', Tamil: 'Tamil',
  'none yet': 'belum ada',
  'Switch to light mode': 'Tukar ke mod cerah', 'Switch to dark mode': 'Tukar ke mod gelap',
  'Light mode': 'Mod cerah', 'Dark mode': 'Mod gelap',
  'Reading preferences': 'Tetapan bacaan', Reading: 'Bacaan', 'Type size': 'Saiz teks',
  Small: 'Kecil', Medium: 'Sederhana', Large: 'Besar', Spacing: 'Jarak', Compact: 'Padat', Roomy: 'Lapang',
  Theme: 'Tema', Auto: 'Auto', Light: 'Cerah', Dark: 'Gelap',
  "Saved on this device. Auto follows your device's setting. Picking a size or spacing clears your Tune changes.":
    'Disimpan pada peranti ini. Auto mengikut tetapan peranti anda. Memilih saiz atau jarak akan memadam ubahan Tune anda.',
  Columns: 'Lajur', 'One column': 'Satu lajur', 'Two columns': 'Dua lajur', 'Three columns': 'Tiga lajur',
  Politics: 'Politik', Nation: 'Nasional', 'Business & markets': 'Bisnes & pasaran', World: 'Dunia', Sport: 'Sukan',
  'Entertainment & life': 'Hiburan & gaya hidup', 'Tech & motoring': 'Teknologi & motor',
  '{{n}} headlines from {{o}} outlets': '{{n}} tajuk berita daripada {{o}} media',
  Daily: 'Harian', Weekly: 'Mingguan',
  '{{n}} new in 1h': '{{n}} baharu dalam 1j', 'Latest {{age}} ago': 'Terbaru {{age}} lalu',
  '{{n}} new headlines in the last hour': '{{n}} tajuk baharu dalam sejam lalu',
  'No new headlines in the last hour': 'Tiada tajuk baharu dalam sejam lalu',
  'No Chinese headlines yet. Guang Ming and See Hua block our collector.':
    'Belum ada tajuk berita Cina. Guang Ming dan See Hua menyekat pengumpul kami.',
  'Nothing on the wire for this language.': 'Tiada berita dalam bahasa ini.',
  'Logo options': 'Pilihan logo', 'Try other logos': 'Cuba logo lain', 'Logo colour': 'Warna logo', 'Try logo colours': 'Cuba warna logo', Symbol: 'Simbol', Colour: 'Warna',
  Style: 'Gaya', Tile: 'Jubin', Plain: 'Polos',
  'The first Kilas: two swooshes forming an S': 'Kilas asal: dua lengkungan membentuk S', 'Sharp corners and a steeper lean': 'Bucu tajam, lebih condong',
  'Wider and flatter, like a fast blur': 'Lebih lebar dan landai, seperti kabur laju', 'A deeper sweep between the blades': 'Lengkungan lebih dalam antara bilah',
  'Softer, rounder corners': 'Bucu lebih bulat dan lembut', 'Three blades, like headlines flicking past': 'Tiga bilah, seperti tajuk berita berlalu',
  'One blade drawn as an outline, one solid': 'Satu bilah garis luar, satu padu', 'Tilted, leaning into the next story': 'Senget, condong ke berita seterusnya',
  Breaking: 'Tergempar', News: 'Berita', Desk: 'Meja',
  Ringgit: 'Ringgit', Crypto: 'Kripto', 'Waktu solat': 'Waktu solat', Weather: 'Cuaca', 'Bursa today': 'Bursa hari ini', 'Coming up': 'Akan datang',
  '7 days to {{d}}': '7 hari hingga {{d}}', 'Tomorrow, {{d}}': 'Esok, {{d}}', Headlines: 'Tajuk berita', 'Next 2 weeks': '2 minggu akan datang',
  Source: 'Sumber', 'Licence {{l}}': 'Lesen {{l}}', 'Source: {{name}}': 'Sumber: {{name}}',
  'Daily 5 pm middle rates, through data.gov.my. The line shows the last 7 trading days, and the change is against the day before.':
    'Kadar tengah harian 5 petang, melalui data.gov.my. Garisan menunjukkan 7 hari dagangan terakhir, dan perubahan dibanding hari sebelumnya.',
  'Binance market data': 'Data pasaran Binance',
  "Prices in US dollars from Binance's free public market data. The line shows 7 days, and the change is against yesterday's close. Not investment advice.":
    'Harga dalam dolar AS daripada data pasaran awam percuma Binance. Garisan menunjukkan 7 hari, dan perubahan dibanding harga tutup semalam. Bukan nasihat pelaburan.',
  'Zone WLY01: Kuala Lumpur and Putrajaya. {{hijri}}. Read through waktusolat.app, which mirrors JAKIM.':
    'Zon WLY01: Kuala Lumpur dan Putrajaya. {{hijri}}. Dibaca melalui waktusolat.app, yang menyalin data JAKIM.',
  'Forecasts and warnings, through data.gov.my.': 'Ramalan dan amaran, melalui data.gov.my.',
  'News outlets on this page': 'Media berita di halaman ini',
  'Market headlines only. Live share prices need a licence from Bursa Malaysia.':
    'Tajuk berita pasaran sahaja. Harga saham langsung memerlukan lesen daripada Bursa Malaysia.',
  'Sekilas desk': 'Meja Sekilas',
  'Picked by hand from headlines and the public holiday list.': 'Dipilih sendiri daripada tajuk berita dan senarai cuti umum.',
  Unsubsidised: 'Tanpa subsidi', Subsidised: 'Bersubsidi', Peninsular: 'Semenanjung',
  Next: 'Seterusnya', Sunrise: 'Matahari terbit',
  'Storms in places, pm': 'Ribut setempat, petang', 'Storms, pm to night': 'Ribut, petang hingga malam',
  'Storms in places': 'Ribut setempat', 'No rain': 'Tiada hujan',
  Storms: 'Ribut petir', 'Storms, pm': 'Ribut, petang', 'Storms, pm–night': 'Ribut, petang–malam', 'till 1 am': 'hingga 1 pagi', 'Rough seas': 'Laut bergelora', 'Strong winds at sea': 'Angin kencang di laut',
  'to 27 Dec': 'hingga 27 Dis',
  'EKVE Section 2 opens, toll-free for a month': 'EKVE Seksyen 2 dibuka, bebas tol selama sebulan',
  'Christmas Day, public holiday': 'Hari Krismas, cuti umum',
  'New Year’s Day, holiday in most states': 'Hari Tahun Baharu, cuti di kebanyakan negeri',
  'Singaporeans must submit the Malaysia Digital Arrival Card': 'Rakyat Singapura perlu menghantar Kad Ketibaan Digital Malaysia',
  Today: 'Hari ini', Yesterday: 'Semalam',
  'Today, {{d}}': 'Hari ini, {{d}}', 'till {{time}}': 'hingga {{time}}', 'to {{date}}': 'hingga {{date}}',
  'Not in yet. Check back soon.': 'Belum ada. Sila semak sebentar lagi.',
  'Updates paused until 8 am': 'Kemas kini dihentikan hingga 8 pagi',
  "Can't reach updates. Trying again.": 'Tidak dapat kemas kini. Mencuba lagi.',
  'Waiting for the first update': 'Menunggu kemas kini pertama',
  'Preview with sample headlines': 'Pratonton dengan tajuk contoh',
  '{{what}}: details': '{{what}}: butiran',
  Settings: 'Tetapan', Done: 'Selesai', All: 'Semua', 'Show headlines in': 'Tunjuk tajuk dalam', 'Filters the news. Nothing is translated.': 'Menapis berita. Tiada yang diterjemah.',
  'Page language': 'Bahasa halaman', 'Menus and labels only.': 'Menu dan label sahaja.', 'Text size': 'Saiz teks',
  About: 'Perihal', 'About Sekilas': 'Perihal Sekilas',
  'Sekilas puts the latest Malaysian headlines on one page. It shows each headline and a link to the outlet that published it, nothing more. Tap a headline to read the full story on the outlet’s own site.':
    'Sekilas menghimpunkan tajuk berita terkini Malaysia dalam satu halaman. Ia hanya menunjukkan tajuk dan pautan ke media yang menerbitkannya. Tekan tajuk untuk membaca berita penuh di laman media itu sendiri.',
  'Headlines from': 'Tajuk berita daripada', 'Numbers and times from': 'Angka dan waktu daripada',
  'Ringgit rates: Bank Negara Malaysia. Fuel prices: Ministry of Finance. Weather and warnings: MetMalaysia. All through data.gov.my under CC BY 4.0. Prayer times: JAKIM e-Solat, through waktusolat.app.':
    'Kadar ringgit: Bank Negara Malaysia. Harga minyak: Kementerian Kewangan. Cuaca dan amaran: MetMalaysia. Semuanya melalui data.gov.my di bawah CC BY 4.0. Waktu solat: JAKIM e-Solat, melalui waktusolat.app.',
  'For outlets': 'Untuk media',
  'If you run an outlet listed here and would rather not be included, ask and we will take it off.':
    'Jika anda mengendalikan media yang disenaraikan di sini dan tidak mahu dimasukkan, beritahu kami dan kami akan mengeluarkannya.',
  'Write to': 'Tulis kepada', Privacy: 'Privasi',
  'No sign-in, no ads and no cookies. Visits are counted with Cloudflare Web Analytics, which does not use cookies or track you across sites. Your language, theme and reading choices stay in this browser.':
    'Tiada log masuk, tiada iklan dan tiada kuki. Lawatan dikira dengan Cloudflare Web Analytics, yang tidak menggunakan kuki atau menjejak anda merentas laman. Pilihan bahasa, tema dan bacaan anda kekal dalam pelayar ini.',
  'Rain': 'Hujan',
  '{{m}} min ago': '{{m}} minit lalu', '1 hour ago': '1 jam lalu', '{{h}} hours ago': '{{h}} jam lalu',
  'Also in {{list}}': 'Juga dalam {{list}}',
}

let saved = 'en'
try { saved = localStorage.getItem('wire-ui') === 'ms' ? 'ms' : 'en' } catch { /* private mode */ }

i18n.use(initReactI18next).init({
  resources: { en: { translation: {} }, ms: { translation: ms } },
  lng: saved,
  fallbackLng: 'en',
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
})
document.documentElement.lang = saved

export const t = (key: string, opts?: Record<string, unknown>) => i18n.t(key, opts)
export const isMs = () => i18n.language === 'ms'

const MONTHS: Record<string, string> = { Mar: 'Mac', May: 'Mei', Aug: 'Ogo', Oct: 'Okt', Dec: 'Dis' }
// "24 Dec" becomes "24 Dis" in Malay.
export function month(s: string) {
  return isMs() ? s.replace(/\b(Mar|May|Aug|Oct|Dec)\b/g, (m) => MONTHS[m]) : s
}

const PARTS = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: 'numeric', minute: '2-digit', hour12: false })
// "10:12 pm" in English, "10:12 malam" in Malay (pagi before noon, tengah hari to 2 pm, petang to 7 pm, then malam).
export function clock(ms: number) {
  const [h, m] = PARTS.format(ms).split(':').map(Number)
  const h12 = ((h + 11) % 12) + 1
  if (!isMs()) return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
  const part = h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam'
  return `${h12}:${String(m).padStart(2, '0')} ${part}`
}

// Row ages: "21m" stays, "1h" becomes "1j" (jam), "2d" becomes "2h" (hari), "now" becomes "kini".
export function age(label: string) {
  if (!isMs()) return label
  return label === 'now' ? 'kini' : label.replace(/h$/, 'j').replace(/d$/, 'h')
}

export function setUiLang(lng: 'en' | 'ms') {
  i18n.changeLanguage(lng)
  document.documentElement.lang = lng
  try { localStorage.setItem('wire-ui', lng) } catch { /* private mode */ }
}

export default i18n

// "24 Dec, 8:31 am" style text from the data files, put into the interface language.
export function stamp(s: string) {
  if (!isMs()) return s
  return month(s).replace(/(\d{1,2}):(\d\d)\s?(am|pm)/i, (_, h, m, ap) => {
    const h24 = (Number(h) % 12) + (ap.toLowerCase() === 'pm' ? 12 : 0)
    const part = h24 < 12 ? 'pagi' : h24 < 14 ? 'tengah hari' : h24 < 19 ? 'petang' : 'malam'
    return `${h}:${m} ${part}`
  }).replace(/^till (\d+) (pagi|tengah hari|petang|malam)$/, 'hingga $1 $2')
}
