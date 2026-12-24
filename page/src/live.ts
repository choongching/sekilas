// Live data for Sekilas. The page reads one ready-made snapshot from /api/latest (a Cloudflare Pages Function that reads
// the collector's database), then checks again every 2 minutes while the tab is open. The preview build has no server,
// so it uses the bundled sample instead.
import { useEffect, useRef, useState } from 'react'
import type { Quote } from '@/data/markets'

export type Item = [outlet: string, title: string, url: string, time: string, lang: string]
export type Snapshot = { v: number; built_at: string; items: Item[]; markets: Record<string, { at: string; data: any }> }
export type Status = 'loading' | 'live' | 'waiting' | 'paused' | 'offline' | 'preview'

export const LIVE = import.meta.env.VITE_LIVE === '1'
const API = (import.meta.env.VITE_API as string | undefined) ?? '/api/latest'
const EVERY = 2 * 60e3

export function useSnapshot() {
  const [snap, setSnap] = useState<Snapshot | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const last = useRef(0)
  const built = useRef('')
  useEffect(() => {
    if (!LIVE) {
      import('@/data/preview-snapshot.json').then((m) => { setSnap(m.default as unknown as Snapshot); setStatus('preview') })
      return
    }
    let stop = false
    const load = async () => {
      if (document.visibilityState !== 'visible') return
      last.current = Date.now()
      try {
        // no-cache: the browser asks again with the snapshot's tag, and the server answers "not changed" when nothing is new.
        const res = await fetch(API, { cache: 'no-cache', headers: { accept: 'application/json' } })
        if (stop) return
        if (res.status === 429) { setStatus('paused'); return }
        if (res.status === 503) { setStatus('waiting'); return }
        if (!res.ok) throw new Error(String(res.status))
        const s = (await res.json()) as Snapshot
        if (stop) return
        if (s.built_at !== built.current) { built.current = s.built_at; setSnap(s) }
        setStatus('live')
      } catch {
        if (!stop) setStatus('offline')
      }
    }
    load()
    const id = window.setInterval(load, EVERY)
    const onShow = () => { if (document.visibilityState === 'visible' && Date.now() - last.current >= EVERY) load() }
    document.addEventListener('visibilitychange', onShow)
    return () => { stop = true; window.clearInterval(id); document.removeEventListener('visibilitychange', onShow) }
  }, [])
  return { snap, status }
}

// A clock that moves once a minute, so "5 min ago" stays true between updates.
export function useMinute() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 60e3); return () => window.clearInterval(id) }, [])
  return now
}

// ---- Turning the snapshot's market data into what the panels show ----

const DATE = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' })
export const dayLabel = (iso: string) => DATE.format(Date.parse(iso.slice(0, 10) + 'T00:00:00Z'))
const MYT_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit' })
export const mytDay = (ms: number) => MYT_DAY.format(ms) // "2026-12-24"

export function ringgit(s: Snapshot | null) {
  const rows: any[] = s?.markets.ringgit?.data ?? []
  const pairs: [string, string][] = [['USD/MYR', 'usd'], ['SGD/MYR', 'sgd'], ['EUR/MYR', 'eur'], ['CNY/MYR', 'cny']]
  const last7 = rows.slice(-7)
  const quotes: Quote[] = pairs.map(([label, k]) => {
    const series = last7.map((r) => Number(r[k])).filter((n) => Number.isFinite(n))
    const v = series.at(-1)
    return { label, value: v == null ? '–' : v.toFixed(4), note: '', series }
  }).filter((q) => q.series!.length > 0)
  return { quotes, to: rows.length ? dayLabel(rows.at(-1).date) : '' }
}

export function fuel(s: Snapshot | null) {
  const rows: any[] = s?.markets.fuel?.data ?? []
  const last5 = rows.slice(-5)
  const kinds: [string, string, string][] = [['RON95', 'ron95', 'Unsubsidised'], ['BUDI95', 'budi95', 'Subsidised'], ['RON97', 'ron97', ''], ['Diesel', 'diesel', 'Peninsular']]
  const quotes: Quote[] = kinds.map(([label, k, note]) => {
    const series = last5.map((r) => Number(r[k])).filter((n) => Number.isFinite(n))
    const v = series.at(-1)
    return { label, value: v == null ? '–' : 'RM' + v.toFixed(2), note, series }
  }).filter((q) => q.series!.length > 0)
  return { quotes, from: rows.length ? dayLabel(rows.at(-1).date) : '' }
}

// MetMalaysia writes forecasts in Malay. English gets a short plain version; Malay keeps the original words.
const WX_EN: [RegExp, string][] = [[/^tiada hujan/i, 'No rain'], [/^ribut petir/i, 'Storms'], [/^hujan/i, 'Rain'], [/^berjerebu/i, 'Hazy'], [/^mendung/i, 'Cloudy'], [/^cerah/i, 'Clear'], [/^berangin/i, 'Windy']]
const WHERE_EN: [RegExp, string][] = [[/beberapa tempat/i, ' in places'], [/satu dua tempat/i, ' in a few places'], [/kebanyakan tempat/i, ' in most places']]
const WHEN_EN: [RegExp, string][] = [[/^petang dan malam/i, 'pm to night'], [/^pagi dan petang/i, 'am and pm'], [/^pagi/i, 'am'], [/^petang/i, 'pm'], [/^malam/i, 'night'], [/sepanjang hari/i, 'all day']]
function pick(list: [RegExp, string][], s = '') { return list.find(([re]) => re.test(s))?.[1] }
export function wxWords(summary = '', when = '', ms = false) {
  if (ms) {
    const w = /^tiada/i.test(when || '') || !when ? '' : `, ${when.toLowerCase()}`
    return { note: (summary || '–') + w, short: (summary || '–').replace(/ di (beberapa|satu dua|kebanyakan) tempat/i, '') + w }
  }
  const base = pick(WX_EN, summary) ?? summary
  const where = pick(WHERE_EN, summary) ?? ''
  const time = base === 'No rain' ? '' : pick(WHEN_EN, when)
  return { note: base + where + (time ? `, ${time}` : ''), short: base + (time ? `, ${time}` : '') }
}

export type City = { label: string; lo: number; hi: number; summary: string; when: string }
// Before 6 pm Malaysia time the panel shows today; after that, tomorrow.
export function weather(s: Snapshot | null, now: number) {
  const cities: any[] = s?.markets.weather?.data ?? []
  const today = mytDay(now)
  const evening = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: 'numeric', hour12: false }).format(now)) >= 18
  const want = evening ? mytDay(now + 864e5) : today
  let day = ''
  const out: City[] = []
  for (const c of cities) {
    const d = c.days?.find((x: any) => x.date >= want) ?? c.days?.at(-1)
    if (!d || d.min == null || d.max == null) continue
    day = day || d.date
    out.push({ label: c.label, lo: Number(d.min), hi: Number(d.max), summary: d.summary ?? '', when: d.when ?? '' })
  }
  return { cities: out, day, isToday: day === today }
}

export type Warning = { en: string; ms: string; to: string; areaEn: string; areaMs: string; textEn: string; textMs: string }
export function warnings(s: Snapshot | null, now: number) {
  const rows: any[] = s?.markets.warnings?.data ?? []
  const seen = new Set<string>()
  return rows
    .filter((w) => !/no advisory|tiada nasihat/i.test(`${w.en} ${w.ms}`) && (!w.to || Date.parse(w.to + '+08:00') > now))
    // Kept in the collector's order: newest warning first.
    .map((w): Warning => ({
      en: String(w.en || '').replace(/\s*warning\s*/i, ' ').trim(), ms: String(w.ms || w.en || '').replace(/^amaran\s*/i, '').trim(), to: w.to || '',
      areaEn: w.area_en || '', areaMs: w.area_ms || w.area_en || '', textEn: w.text_en || '', textMs: w.text_ms || w.text_en || '',
    }))
    .filter((w) => { const k = w.en + '|' + w.areaEn; if (!w.en || seen.has(k)) return false; seen.add(k); return true })
    .slice(0, 3)
}

const HIJRI = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah']
const NAMES = ['Subuh', 'Syuruk', 'Zohor', 'Asar', 'Maghrib', 'Isyak']
export function solat(s: Snapshot | null, now: number) {
  const d = s?.markets.solat?.data
  if (!d?.days) return null
  const [y, m, dd] = mytDay(now).split('-').map(Number)
  if (d.year !== y || d.month !== m) return null
  const row = d.days.find((r: any[]) => r[0] === dd)
  if (!row) return null
  const [hy, hm, hd] = String(row[1]).split('-').map(Number)
  return {
    day: dayLabel(mytDay(now)),
    hijri: hy && hm ? `${hd} ${HIJRI[hm - 1]} ${hy}` : '',
    times: NAMES.map((name, i) => ({ name, t: Number(row[2 + i]) })),
  }
}
