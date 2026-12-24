import React, { useEffect, useMemo, useState } from "react"
import { ArrowUpRight, Clock, CloudLightning, CloudSun, Sun as SunIcon, Waves, Monitor, Moon, Sun, Columns2, Columns3, Layers, Radio, Rows3, Video } from 'lucide-react'
import outlets from '@/data/outlets.json'
import { COMING_UP, type Quote } from '@/data/markets'
import { LIVE, useSnapshot, useMinute, ringgit as toRinggit, fuel as toFuel, weather as toWeather, warnings as toWarnings, solat as toSolat, wxWords, mytDay, dayLabel, type Item, type Snapshot, type Status, type City, type Warning } from '@/live'
import { toRow, DESKS as DESKS_JS } from '@/lib/display.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectGroup, SelectContent, SelectItem, SelectItemText, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Change, Spark } from '@/components/Spark'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tuner, toCss, type Tune, type TuneKey } from '@/Tuner'
import { cn } from '@/lib/utils'
import { BrandMark } from '@/components/BrandMark'
import { useTranslation } from 'react-i18next'
import { MH, MobileHeader } from '@/MobileHeader'
import { t, age as ageText, clock, month, setUiLang, isMs } from '@/i18n'

type Row = {
  text: string; labels: string[]; hide: string | null; desk: string; lang: string
  source: string; age: string; time: string; url: string; outlet: string; full: string; t: number; also: string[]
}
type Theme = 'system' | 'light' | 'dark'
type Lang = 'all' | 'en' | 'ms' | 'ta' | 'zh'
type Size = 's' | 'm' | 'l'
type Space = 'compact' | 'roomy'

// Agate's Reading menu. Sizes measured on agate.now/wire (see TYPE-SPEC.md). The tuning panel adjusts on top of these.
const FONT: Record<Size, number> = { s: 13, m: 14, l: 17.5 }
// CC's own tuning (Dec 24, 9:26 am; file cc-settings-sekilas-2026-12-24-b.json) is the default look for Large text with Roomy spacing.
const CC_BASE: Tune = {
  fs: 14, fsSm: 12, fsLabel: 13, track: 0.02, row: 28, hdr: 30, rows: 10.65, pad: 6, ageW: 34, gap: 4, side: 300, bar: 37, tick: 64, tickW: 134, tickFs: 14, tickLabel: 10.5, tickTag: 9.5, tickChg: 10, tickPad: 9, tickGap: 1, tickLineGap: 2.5, sparkH: 13, sparkW: 0.75, sparkFill: 0.08, tri: 0.54, sideSparkW: 50, lineFade: 0.2, fillFade: 0.05,
}
// Dec 24, 2:29 pm: CC asked for Large to be as big as their 125% zoomed view, so every size in their tuning is 25% bigger.
// Ratios (line strength, fades, triangle size in em, rows per column) stay as they were.
const LARGE = 1.25
const SCALE_KEYS: TuneKey[] = ['fs', 'fsSm', 'fsLabel', 'row', 'hdr', 'pad', 'ageW', 'gap', 'side', 'bar', 'tick', 'tickW', 'tickFs', 'tickLabel', 'tickTag', 'tickChg', 'tickPad', 'tickGap', 'tickLineGap', 'sparkH']
const CC_DEFAULT: Tune = { ...CC_BASE, ...Object.fromEntries(SCALE_KEYS.map((k) => [k, Math.round(CC_BASE[k] * LARGE * 2) / 2])) }
function readingBase(size: Size, space: Space): Tune {
  if (size === 'l' && space === 'roomy') return CC_DEFAULT
  const fs = FONT[size]
  const roomy = space === 'roomy'
  return {
    fs, fsSm: fs - 2, fsLabel: fs - 1, track: 0.02,
    row: roomy ? fs * 2 : Math.round(fs * 1.39 * 2) / 2, hdr: roomy ? 30 : 23, rows: roomy ? 10.65 : 12.65,
    pad: 6, ageW: Math.round(fs * 2.4), gap: 4, side: roomy ? 300 : 280,
    bar: roomy ? 40 : 32, tick: roomy ? 66 : 56, tickW: roomy ? 150 : 132, tickFs: fs + 1,
    tickLabel: roomy ? 11.5 : 11, tickTag: roomy ? 10.5 : 10, tickChg: roomy ? 11.5 : 11, tickPad: roomy ? 10 : 6, tickGap: 2, tickLineGap: roomy ? 5 : 3, sparkH: roomy ? 13 : 10, sparkW: 1.25, sparkFill: 0.12, tri: 0.43, sideSparkW: 50, lineFade: 0.2, fillFade: 0.05,
  }
}

// The page's clock. Set on every render from the minute timer, so ages like "5 min ago" stay true.
let NOW = Date.now()
const MYT = new Intl.DateTimeFormat('en-MY', { timeZone: 'Asia/Kuala_Lumpur', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const OUTLETS = outlets as unknown as Record<string, [string, string]>
const DESKS = DESKS_JS as [string, string][]
// Which outlets' headlines to show, by the language they write in. It filters the news, it does not translate the page.
const LANGS: { id: Lang; label: string; native?: string }[] = [
  { id: 'all', label: 'All languages' }, { id: 'en', label: 'English' }, { id: 'ms', label: 'Malay', native: 'Bahasa Melayu' },
  { id: 'zh', label: 'Chinese', native: '中文' }, { id: 'ta', label: 'Tamil', native: 'தமிழ்' },
]

function buildRows(items: Item[]): Row[] {
  const rows: Row[] = items.map(([outlet, title, url, t, lang]) => {
    const r = toRow({ outlet, title, url, published_at: t, first_seen: t }, OUTLETS[outlet]?.[1] ?? lang, NOW)
    return { ...r, outlet, full: OUTLETS[outlet]?.[0] ?? outlet, t: Date.parse(t), also: [] }
  })
  const shown = rows.filter((r) => !r.hide).sort((a, b) => b.t - a.t)
  // The same headline from several outlets becomes one row with "+1"
  const byText = new Map<string, Row>()
  const out: Row[] = []
  for (const r of shown) {
    const key = r.text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    const first = byText.get(key)
    if (first) { if (first.outlet !== r.outlet) first.also.push(r.source); continue }
    byText.set(key, r)
    out.push(r)
  }
  return out
}

function useReveal(steps: number, go: boolean) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!go) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setN(steps); return }
    let i = 0
    const id = window.setInterval(() => { i += 1; setN(i); if (i >= steps) window.clearInterval(id) }, 90)
    return () => window.clearInterval(id)
  }, [steps, go])
  return n
}

// Marks every .fade-end element that is cut off, so only those fade. Re-checks when sizes change.
function useFadeClip() {
  useEffect(() => {
    const check = (el: Element) => {
      const h = el as HTMLElement
      if (h.scrollWidth > h.clientWidth + 1) h.setAttribute('data-clipped', ''); else h.removeAttribute('data-clipped')
    }
    const ro = new ResizeObserver((entries) => entries.forEach((e) => check(e.target)))
    const watch = (root: ParentNode) => root.querySelectorAll('.fade-end').forEach((el) => { if (!(el as any)._fadeWatched) { (el as any)._fadeWatched = true; ro.observe(el) } check(el) })
    watch(document)
    const mo = new MutationObserver(() => watch(document))
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { ro.disconnect(); mo.disconnect() }
  }, [])
}

function usePref<T extends string>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => { try { return (localStorage.getItem(key) as T) || initial } catch { return initial } })
  useEffect(() => { try { localStorage.setItem(key, v) } catch { /* private mode */ } }, [key, v])
  return [v, setV] as const
}

export default function App() {
  useFadeClip()
  const { i18n } = useTranslation()
  const ui = i18n.language === 'ms' ? 'ms' : 'en'
  const { snap, status } = useSnapshot()
  const now = useMinute()
  NOW = Math.max(now, Date.now() - 60e3)
  const all = useMemo(() => buildRows(snap?.items ?? []), [snap, now])
  const builtAt = snap?.built_at ? Date.parse(snap.built_at) : 0
  const [lang, setLang] = usePref<Lang>('wire-lang', 'all')
  const [cols, setCols] = usePref<'1' | '2' | '3'>('wire-cols-v2', '2')
  const [size, setSize] = usePref<Size>('wire-size', 'l')
  const [space, setSpace] = usePref<Space>('wire-space', 'roomy')
  const [theme, setTheme] = usePref<Theme>('wire-theme', 'system')
  useEffect(() => {
    const el = document.documentElement
    if (theme === 'system') el.removeAttribute('data-theme'); else el.setAttribute('data-theme', theme)
  }, [theme])
  const systemDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = theme === 'dark' || (theme === 'system' && systemDark)
  const base = readingBase(size, space)
  const [tweak, setTweak] = useState<Partial<Tune>>(() => { try { return JSON.parse(localStorage.getItem('wire-tune-v8') || '{}') } catch { return {} } })
  useEffect(() => { try { localStorage.setItem('wire-tune-v8', JSON.stringify(tweak)) } catch { /* private mode */ } }, [tweak])
  const tune: Tune = { ...base, ...tweak }
  const setTune = (k: TuneKey, v: number) => setTweak((t) => ({ ...t, [k]: v }))
  const revealed = useReveal(1 + DESKS.length + SIDE_BLOCKS, !!snap)
  const rows = lang === 'all' ? all : all.filter((r) => r.lang === lang)
  const langCount = (id: Lang) => (id === 'all' ? all.length : all.filter((r) => r.lang === id).length)
  const byDesk = (id: string) => rows.filter((r) => r.desk === id)
  const outletsSeen = new Set(all.map((r) => r.outlet)).size
  const bursa = all.filter((r) => /\b(Bursa|KLCI)\b/i.test(r.text)).slice(0, 4)

  return (
    <TooltipProvider delayDuration={250}>
      <div className={cn('flex min-h-full flex-col', MH === 'c' && 'pb-16 md:pb-0')} style={toCss(tune)}>
        {MH && (
          <div className="contents md:hidden">
            <MobileHeader v={MH} p={{ logo: <Logo />, when: builtAt > 0 ? t('As of {{when}}', { when: whenLabel(builtAt) }) : '', status: <StatusNote status={status} />, lang, setLang, langs: LANGS, count: langCount, ui, setUi: setUiLang, size, setSize: (v) => { setSize(v); setTweak({}) }, theme, setTheme }} />
          </div>
        )}
        <header className={cn('sticky top-0 z-20 min-h-[var(--bar)] flex-wrap items-center gap-x-5 gap-y-1 border-b border-line bg-bg px-2', MH ? 'hidden md:flex' : 'flex')}>
          {/* Wordmark with a quiet timestamp beside it, sharing its baseline. */}
          <div className="flex items-center gap-2.5">
            <Logo />
            {builtAt > 0 ? (
              <time dateTime={new Date(builtAt).toISOString()} className="text-[calc(var(--fs)*0.79)] tracking-[0.01em] text-muted" title={t('When these headlines were collected, in Malaysia time')}>
                {t('As of {{when}}', { when: whenLabel(builtAt) })}
              </time>
            ) : !LIVE ? null : <Skeleton className="h-[9px] w-24" />}
            <StatusNote status={status} />
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <Select value={lang} onValueChange={(v) => setLang(v as Lang)}>
              <SelectTrigger aria-label={t('Show headlines written in')} className="h-11 sm:h-[calc(var(--fs)*2)]">
                <span className="font-mono text-[calc(var(--fs)*0.86)] text-muted">{t('Headlines in')}</span>
                <span className="text-[length:var(--fs)]"><SelectValue /></span>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectGroup><SelectLabel>{t('Show headlines written in')}</SelectLabel></SelectGroup>
                {LANGS.map((l, i) => (
                  <React.Fragment key={l.id}>
                    {i === 1 && <SelectSeparator />}
                    <SelectItem value={l.id} disabled={langCount(l.id) === 0 && l.id !== lang}>
                      <SelectItemText>{t(l.label)}</SelectItemText>
                      {l.native && <span className="text-muted" lang={l.id}>{l.native}</span>}
                      <span className="ml-auto pl-4 font-mono text-[calc(var(--fs)*0.86)] text-muted">{langCount(l.id) || t('none yet')}</span>
                    </SelectItem>
                  </React.Fragment>
                ))}
              </SelectContent>
            </Select>
            {/* Interface language: the page's own words only. Headlines stay in the language they were written in. */}
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex">
                  <ToggleGroup type="single" size="sm" value={ui} onValueChange={(v) => v && setUiLang(v as 'en' | 'ms')} aria-label={t('Interface language')} className="gap-0">
                    <ToggleGroupItem value="en" lang="en" aria-label="English" className="h-11 rounded-none px-[7px] font-mono text-[calc(var(--fs)*0.82)] tracking-[0.04em] sm:h-[calc(var(--fs)*2)]">EN</ToggleGroupItem>
                    <ToggleGroupItem value="ms" lang="ms" aria-label="Bahasa Malaysia" className="h-11 rounded-none px-[7px] font-mono text-[calc(var(--fs)*0.82)] tracking-[0.04em] sm:h-[calc(var(--fs)*2)]">BM</ToggleGroupItem>
                  </ToggleGroup>
                </span>
              </TooltipTrigger>
              <TooltipContent>{t('Interface language')}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={t(isDark ? 'Switch to light mode' : 'Switch to dark mode')}
                  className="grid h-11 w-9 place-items-center text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent sm:h-[calc(var(--fs)*2)]">
                  {isDark ? <Sun className="size-[calc(var(--fs)*1.15)]" strokeWidth={1.5} /> : <Moon className="size-[calc(var(--fs)*1.15)]" strokeWidth={1.5} />}
                </button>
              </TooltipTrigger>
              <TooltipContent>{t(isDark ? 'Light mode' : 'Dark mode')}</TooltipContent>
            </Tooltip>
            <Popover>
              <PopoverTrigger className="h-11 px-2 font-sans text-[calc(var(--fs)*1.29)] font-semibold text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent sm:h-[calc(var(--fs)*2)]" aria-label={t('Reading preferences')}>Aa</PopoverTrigger>
              <PopoverContent align="end" className="w-80">
                <p className="font-sans text-[20px] font-semibold">{t('Reading')}</p>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[15px]">{t('Type size')}</span>
                  <ToggleGroup type="single" size="sm" variant="outline" value={size} onValueChange={(v) => { if (v) { setSize(v as Size); setTweak({}) } }} aria-label={t('Type size')} className="gap-0">
                    <ToggleGroupItem value="s" className="rounded-none">{t('Small')}</ToggleGroupItem>
                    <ToggleGroupItem value="m" className="rounded-none">{t('Medium')}</ToggleGroupItem>
                    <ToggleGroupItem value="l" className="rounded-none">{t('Large')}</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[15px]">{t('Spacing')}</span>
                  <ToggleGroup type="single" size="sm" variant="outline" value={space} onValueChange={(v) => { if (v) { setSpace(v as Space); setTweak({}) } }} aria-label={t('Spacing')} className="gap-0">
                    <ToggleGroupItem value="compact" className="rounded-none">{t('Compact')}</ToggleGroupItem>
                    <ToggleGroupItem value="roomy" className="rounded-none">{t('Roomy')}</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[15px]">{t('Theme')}</span>
                  <ToggleGroup type="single" size="sm" variant="outline" value={theme} onValueChange={(v) => v && setTheme(v as Theme)} aria-label={t('Theme')} className="gap-0">
                    <ToggleGroupItem value="system" className="gap-1 rounded-none"><Monitor className="size-3.5" strokeWidth={1.5} aria-hidden />{t('Auto')}</ToggleGroupItem>
                    <ToggleGroupItem value="light" className="gap-1 rounded-none"><Sun className="size-3.5" strokeWidth={1.5} aria-hidden />{t('Light')}</ToggleGroupItem>
                    <ToggleGroupItem value="dark" className="gap-1 rounded-none"><Moon className="size-3.5" strokeWidth={1.5} aria-hidden />{t('Dark')}</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <p className="mt-3 text-[length:var(--fs)] text-muted">{t("Saved on this device. Auto follows your device's setting. Picking a size or spacing clears your Tune changes.")}</p>
              </PopoverContent>
            </Popover>
            <ToggleGroup type="single" size="sm" value={cols} onValueChange={(v) => v && setCols(v as '1' | '2' | '3')} aria-label={t('Columns')} className="hidden lg:flex">
              <ToggleGroupItem value="1" aria-label={t('One column')} className="h-7 rounded-none px-[var(--pad)]"><Rows3 className="size-[calc(var(--fs)*1.15)]" /></ToggleGroupItem>
              <ToggleGroupItem value="2" aria-label={t('Two columns')} className="h-7 rounded-none px-[var(--pad)]"><Columns2 className="size-[calc(var(--fs)*1.15)]" /></ToggleGroupItem>
              <ToggleGroupItem value="3" aria-label={t('Three columns')} className="h-7 rounded-none px-[var(--pad)]"><Columns3 className="size-[calc(var(--fs)*1.15)]" /></ToggleGroupItem>
            </ToggleGroup>
          </div>
        </header>

        <div className={cn('contents', MH && 'mh-strip')}><Ticker ready={revealed > 0} snap={snap} /></div>

        {/* Desktop and tablet: the grid */}
        <main className="hidden flex-1 bg-bg md:grid md:grid-cols-[minmax(0,1fr)_var(--side)]">
          <div className={cn('grid content-start bg-bg', cols === '1' ? 'grid-cols-1' : cols === '2' ? 'grid-cols-2' : 'grid-cols-3')}>
            {DESKS.map(([id, name], i) => (
              <DeskPanel key={id} id={id} name={t(name)} rows={byDesk(id)} ready={revealed > i + 1} lang={lang} />
            ))}
          </div>
          <SidePanel step={revealed - 1 - DESKS.length} bursa={bursa} snap={snap} now={now} />
        </main>

        {/* Phone: one desk at a time */}
        <Tabs defaultValue="politics" className="flex-1 md:hidden">
          <ScrollArea className="w-full border-b border-line bg-panel" orientation="horizontal">
            <TabsList className="flex w-max px-2">
              {DESKS.map(([id, name]) => (
                <TabsTrigger key={id} value={id} className="font-mono text-[12px] uppercase">{t(name)} <span className="ml-1.5 text-[11px] text-muted">{byDesk(id).length}</span></TabsTrigger>
              ))}
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
          {DESKS.map(([id, name], i) => (
            <TabsContent key={id} value={id} className="bg-panel">
              <DeskPanel id={id} name={t(name)} rows={byDesk(id)} ready={revealed > i + 1} lang={lang} phone />
            </TabsContent>
          ))}
          <div className="border-t border-line"><SidePanel step={revealed - 1 - DESKS.length} bursa={bursa} snap={snap} now={now} /></div>
        </Tabs>

        {SHOW_TUNER && <Tuner value={tune} base={base} onChange={setTune} onReset={() => setTweak({})} />}
        <footer className="flex min-h-5 flex-wrap items-center gap-x-6 border-t border-line bg-bg px-2 py-0.5 font-mono text-[11.5px] text-muted">
          <span>{t('{{n}} headlines from {{o}} outlets', { n: all.length, o: outletsSeen })}</span>
        </footer>
      </div>
    </TooltipProvider>
  )
}

// The logo, locked by CC on Dec 24: Kilas Dalam (10:55 am) on the Dakwat tile (10:56 am). It is also the tab icon.
function Logo() {
  const svgRef = React.useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (!svgRef.current) return
    const href = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(svgRef.current))
    let link = document.querySelector<HTMLLinkElement>('link[rel=icon]')
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link) }
    link.href = href
  }, [])
  return (
    <span className="flex items-center gap-[7px] self-center text-[calc(var(--fs)+7px)] leading-none">
      <BrandMark mark="dalam" color="dakwat" svgRef={svgRef} className="size-[1.05em] shrink-0" />
      <span className="font-sans font-semibold tracking-[-0.015em]">sekilas</span>
    </span>
  )
}

function Ticker({ ready, snap }: { ready: boolean; snap: Snapshot | null }) {
  const items: Quote[] = ready ? [...toRinggit(snap).quotes, ...toFuel(snap).quotes] : Array.from({ length: 8 }, (_, i) => ({ label: String(i), value: '', note: '' }))
  return (
    // No scroll bar over the lines: the strip fades at the right edge to show there's more, and scrolls sideways with a trackpad or shift and the mouse wheel.
    <ScrollArea className="strip-fade border-b border-line" orientation="horizontal">
      <div className="flex w-max divide-x divide-line">
        {!ready && items.map((q) => (
          <div key={q.label} aria-hidden className="flex h-[var(--tick)] w-[var(--tick-w)] flex-col justify-center gap-[6px] px-[var(--tick-pad)]">
            <Skeleton className="h-[calc(var(--tick-label)-2px)] w-3/5" />
            <Skeleton className="h-[calc(var(--tick-fs)-4px)] w-4/5" />
            <Skeleton className="h-[var(--spark-h)] w-full" />
          </div>
        ))}
        {ready && items.map((q) => (
          <div key={q.label} className="rise flex h-[var(--tick)] w-[var(--tick-w)] flex-col justify-center px-[var(--tick-pad)]">
            <span className="flex items-baseline justify-between font-mono uppercase">
              <span className="text-[length:var(--tick-label)] font-medium">{q.label}</span>
              <span className="text-[length:var(--tick-tag)] text-muted">{q.tag ?? t(q.label.includes('/') ? 'Daily' : 'Weekly')}</span>
            </span>
            <span className="mt-[var(--tick-gap)] flex items-baseline justify-between gap-2 leading-tight">
              <span className="text-[length:var(--tick-fs)] tabular-nums">{q.value}</span>
              <Change series={q.series} className="font-mono text-[length:var(--tick-chg)]" />
            </span>
            <Spark series={q.series} className="mt-[var(--tick-line-gap)] h-[var(--spark-h)] w-full" />
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}

const EMPTY_NOTE: Record<string, string> = {
  zh: 'No Chinese headlines yet. Guang Ming and See Hua block our collector.',
}

function DeskPanel({ id, name, rows, ready, lang, phone }: { id: string; name: string; rows: Row[]; ready: boolean; lang: Lang; phone?: boolean }) {
  const lastHour = rows.filter((r) => NOW - r.t <= 3600e3).length
  return (
    <section className={cn('flex flex-col border-t-2 border-t-[var(--desk)] bg-bg', !phone && 'h-[calc(var(--hdr)+var(--row)*var(--rows)+2px)] border-r border-r-line', `desk-${id}`)} aria-label={name}>
      <div className="flex h-[var(--hdr)] shrink-0 items-center justify-between border-b border-line px-[var(--pad)]">
        <h2 className={cn('font-mono text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--track)] text-[var(--desk)]', phone && 'sr-only')}>{name}</h2>
        {ready ? (
          // Says how busy the column is: new headlines in the last hour, or how long since the latest one when it's quiet.
          <span className="shrink-0 whitespace-nowrap pl-2 font-mono text-[length:var(--fs-sm)] text-muted" title={lastHour > 0 ? t('{{n}} new headlines in the last hour', { n: lastHour }) : t('No new headlines in the last hour')}>
            {lastHour > 0 ? t('{{n}} new in 1h', { n: lastHour }) : rows[0] ? t('Latest {{age}} ago', { age: ageText(rows[0].age) }) : ''}
          </span>
        ) : <Skeleton className="h-[calc(var(--fs-sm)-2px)] w-24" />}
      </div>
      {!ready ? (
        <div className={cn(!phone && 'min-h-0 flex-1 overflow-hidden')} aria-hidden>
          {Array.from({ length: phone ? 12 : 10 }, (_, i) => <SkeletonRow key={i} i={i} cols={['age', 'text', 'tag']} />)}
        </div>
      ) : rows.length === 0 ? (
        <p className="px-3 py-3 text-[14px] text-muted">{t(EMPTY_NOTE[lang] ?? 'Nothing on the wire for this language.')}</p>
      ) : (
        phone ? (
          <ul className="rise">{rows.map((r) => <HeadlineRow key={r.url} r={r} phone />)}</ul>
        ) : (
          <ScrollArea className="min-h-0 flex-1">
            <ul className="rise">{rows.map((r) => <HeadlineRow key={r.url} r={r} />)}</ul>
          </ScrollArea>
        )
      )}
    </section>
  )
}

function HeadlineRow({ r, phone }: { r: Row; phone?: boolean }) {
  const liRef = React.useRef<HTMLLIElement>(null)
  const [boundary, setBoundary] = useState<Element | null>(null)
  const breaking = r.labels.includes('breaking')
  const video = r.labels.includes('video')
  const link = (
    <a href={r.url} target="_blank" rel="noopener noreferrer"
      className={cn('grid items-baseline border-b border-line pl-[var(--pad)] hover:bg-panel-2 focus-visible:bg-panel-2 focus-visible:outline-none',
        r.also.length > 0 ? 'grid-cols-[var(--age-w)_minmax(0,1fr)_auto]' : 'grid-cols-[var(--age-w)_minmax(0,1fr)]',
        // The headline runs into the right padding: with the fade there, it reads longer without touching the edge.
        phone ? 'gap-x-[var(--gap)] py-2 pr-[var(--pad)]' : 'h-[var(--row)] items-center gap-x-[var(--gap)]')}>
      <time className="font-mono text-[length:var(--fs-sm)] text-muted">{ageText(r.age)}</time>
      <span className={cn('text-[length:var(--fs)] leading-snug', phone ? 'line-clamp-2' : 'fade-end')} lang={r.lang}>
        {breaking && <span className="mr-1.5 inline-flex items-center gap-1 font-semibold text-hot"><Radio className="size-[0.9em]" strokeWidth={1.5} aria-hidden />{t('Breaking')}</span>}
        {video && <Video className="mr-1.5 inline size-[0.95em] -translate-y-px text-muted" strokeWidth={1.25} aria-label="Video" />}
        {r.text}
      </span>
      {r.also.length > 0 && (
        <span className="whitespace-nowrap pr-[var(--pad)] font-mono text-[length:var(--fs-sm)] text-muted">
          <span className="inline-flex items-center gap-0.5" aria-label={t('Also in {{list}}', { list: r.also.length })}><Layers className="size-[1.05em]" strokeWidth={1.25} aria-hidden />{r.also.length}</span>
        </span>
      )}
    </a>
  )
  if (phone) return <li>{link}</li>
  return (
    <li ref={liRef}>
      <HoverCard openDelay={300} closeDelay={120} onOpenChange={(o) => o && setBoundary(liRef.current?.closest('section') ?? null)}>
        <HoverCardTrigger asChild>{link}</HoverCardTrigger>
        {/* The card stays inside its own column: as wide as the row, opening below it, or above it near the column's end. */}
        <HoverCardContent side="bottom" align="start" sideOffset={0} collisionBoundary={boundary} collisionPadding={0} hideWhenDetached
          className="w-[var(--radix-hover-card-trigger-width)] rounded-none border-ink/25 p-4 shadow-xl">
          <StoryCard r={r} />
        </HoverCardContent>
      </HoverCard>
    </li>
  )
}

const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit' })
const CLOCK = new Intl.DateTimeFormat('en-MY', { timeZone: 'Asia/Kuala_Lumpur', hour: 'numeric', minute: '2-digit' })
const DATE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', day: 'numeric', month: 'short' })

// "Today, 10:08 pm", "Yesterday, 9:15 pm" or "21 Dec, 9:15 pm", in Malaysia time.
function whenLabel(ts: number) {
  const d = DAY.format(ts)
  const day = d === DAY.format(NOW) ? t('Today') : d === DAY.format(NOW - 864e5) ? t('Yesterday') : month(DATE.format(ts))
  return `${day}, ${clock(ts)}`
}
function agoLabel(ts: number) {
  const m = Math.max(1, Math.round((NOW - ts) / 60000))
  if (m < 60) return t('{{m}} min ago', { m })
  const h = Math.round(m / 60)
  return h === 1 ? t('1 hour ago') : t('{{h}} hours ago', { h })
}

// What shows when you rest the pointer on a headline.
function StoryCard({ r }: { r: Row }) {
  const icon = 'size-3.5 shrink-0 text-muted'
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <span className="text-[13.5px] font-medium">{r.full}</span>
      </div>
      <a href={r.url} target="_blank" rel="noopener noreferrer" lang={r.lang} className="text-[16px] font-semibold leading-snug decoration-1 underline-offset-[3px] hover:underline focus-visible:underline focus-visible:outline-none">
        {r.text}<ArrowUpRight className="ml-0.5 inline size-[0.9em] -translate-y-px text-muted" strokeWidth={1.25} aria-hidden />
      </a>
      <div className="flex flex-col gap-1 font-mono text-[12px] text-muted">
        <span className="flex items-center gap-1.5"><Clock className={icon} strokeWidth={1.25} aria-hidden />{whenLabel(r.t)}<span className="ml-auto">{agoLabel(r.t)}</span></span>
        {r.also.length > 0 && <span className="flex items-center gap-1.5"><Layers className={icon} strokeWidth={1.25} aria-hidden />{t('Also in {{list}}', { list: r.also.join(', ') })}</span>}
      </div>
    </div>
  )
}

function SidePanel({ step, bursa, snap, now }: { step: number; bursa: Row[]; snap: Snapshot | null; now: number }) {
  const rg = toRinggit(snap)
  const wx = toWeather(snap, now)
  const warn = toWarnings(snap, now)
  const sol = toSolat(snap, now)
  const today = mytDay(now), until = mytDay(now + 14 * 864e5)
  const coming = COMING_UP.filter((e) => e.date >= today && e.date <= until)
  return (
    <aside className="flex flex-col bg-bg">
      <Block ready={step > 0} skeleton={{ rows: 4, cols: ["label", "value"] }} title={t("Ringgit")} when={rg.to ? t("7 days to {{d}}", { d: month(rg.to) }) : ''} src={{ tag: "BNM", name: "Bank Negara Malaysia", detail: t("Daily 5 pm middle rates, through data.gov.my. The line shows the last 7 trading days, and the change is against the day before."), licence: "CC BY 4.0" }}>
        {rg.quotes.length ? rg.quotes.map((q) => <QuoteRow key={q.label} q={q} />) : <Empty />}
      </Block>
      <Block ready={step > 1} skeleton={{ rows: 6, cols: ["label", "value"] }} title="Waktu solat" when={sol ? `KL, ${month(sol.day)}` : 'KL'} src={{ tag: "JAKIM", name: "JAKIM e-Solat", detail: t("Zone WLY01: Kuala Lumpur and Putrajaya. {{hijri}}. Read through waktusolat.app, which mirrors JAKIM.", { hijri: sol?.hijri ?? '' }) }}>
        {sol ? <SolatRows times={sol.times} now={now} /> : <Empty />}
      </Block>
      <Block ready={step > 2} skeleton={{ rows: 5, cols: ["label", "note", "value"] }} title={t("Weather")} when={wx.day ? t(wx.isToday ? "Today, {{d}}" : "Tomorrow, {{d}}", { d: month(dayLabel(wx.day)) }) : ''} src={{ tag: "MET", name: "MetMalaysia", detail: t("Forecasts and warnings, through data.gov.my."), licence: "CC BY 4.0" }}>
        {wx.cities.length ? <WeatherRows cities={wx.cities} warnings={warn} /> : <Empty />}
      </Block>
      <Block ready={step > 3} skeleton={{ rows: Math.max(bursa.length, 3), cols: ["text"] }} title={t("Bursa today")} when={t("Headlines")} src={{ tag: t("News"), name: t("News outlets on this page"), detail: t("Market headlines only. Live share prices need a licence from Bursa Malaysia.") }}>
        {bursa.length ? bursa.map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="flex h-[var(--row)] items-center gap-2 border-b border-line pl-[var(--pad)] hover:bg-panel-2">
            <span className="flex-1 fade-end text-[length:var(--fs)]">{r.text}</span>
          </a>
        )) : <Empty />}
      </Block>
      {coming.length > 0 && (
        <Block ready={step > 4} skeleton={{ rows: coming.length, cols: ["age", "text"] }} title={t("Coming up")} when={t("Next 2 weeks")} src={{ tag: t("Desk"), name: t("Sekilas desk"), detail: t("Picked by hand from headlines and the public holiday list.") }}>
          {coming.map((e) => (
            <div key={e.what} className="grid h-[var(--row)] grid-cols-[calc(var(--fs)*3.6)_minmax(0,1fr)] items-center border-b border-line pl-[var(--pad)]">
              <span className="font-mono text-[length:var(--fs-sm)] text-muted">{month(dayLabel(e.date))}</span><span className="fade-end text-[length:var(--fs)]">{t(e.what)}</span>
            </div>
          ))}
        </Block>
      )}
    </aside>
  )
}

const SIDE_BLOCKS = 5
const SHOW_TUNER = !LIVE || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('tune'))

function Empty() {
  return <p className="px-[var(--pad)] py-2 font-mono text-[length:var(--fs-sm)] text-muted">{t('Not in yet. Check back soon.')}</p>
}

// A small line beside the time when updates stop, so nobody reads old headlines as new.
function StatusNote({ status }: { status: Status }) {
  const msg = status === 'paused' ? t('Updates paused until 8 am') : status === 'offline' ? t("Can't reach updates. Trying again.") : status === 'waiting' ? t('Waiting for the first update') : status === 'preview' ? t('Preview with sample headlines') : ''
  if (!msg) return null
  return <span className="font-mono text-[11px] text-hot">{msg}</span>
}

// Weather: warnings first as tinted rows, then each city with a weather icon and its low-to-high range on one shared scale.
function wxIcon(summary: string) {
  if (/ribut|storm/i.test(summary)) return { Icon: CloudLightning, tone: 'text-[var(--storm)]' }
  if (/tiada hujan|cerah|no rain|clear/i.test(summary)) return { Icon: SunIcon, tone: 'text-[var(--sun)]' }
  return { Icon: CloudSun, tone: 'text-muted' }
}
function untilLabel(to: string) {
  const ms = Date.parse(to + '+08:00')
  if (!Number.isFinite(ms)) return ''
  return mytDay(ms) === mytDay(NOW) ? t('till {{time}}', { time: clock(ms) }) : t('to {{date}}', { date: month(dayLabel(mytDay(ms))) })
}
function WeatherRows({ cities, warnings }: { cities: City[]; warnings: Warning[] }) {
  const ms = isMs()
  const lo = Math.min(...cities.map((w) => w.lo)) - 1
  const span = Math.max(...cities.map((w) => w.hi)) + 1 - lo
  return (
    <>
      {warnings.map((w) => {
        const Icon = /sea|wind|laut|angin/i.test(w.en) ? Waves : CloudLightning
        const what = ms ? w.ms : w.en
        const where = ms ? w.areaMs : w.areaEn
        const full = ms ? w.textMs : w.textEn
        const row = (
          <div className="flex flex-col justify-center gap-0.5 border-b border-line border-l-2 border-l-hot bg-[color-mix(in_oklab,var(--down)_9%,transparent)] py-[calc(var(--pad)*0.6)] pl-[calc(var(--pad)-2px)] pr-[var(--pad)] text-left">
            <span className="flex items-center gap-2">
              <Icon className="size-[1.05em] shrink-0 text-hot" strokeWidth={1.5} aria-hidden />
              <span className="min-w-0 flex-1 fade-end text-[length:var(--fs)] font-semibold text-hot">{what}</span>
              <span className="shrink-0 whitespace-nowrap font-mono text-[length:var(--fs-sm)] text-muted">{untilLabel(w.to)}</span>
            </span>
            {where && <span className="fade-end pl-[calc(1.05em+0.5rem)] text-[length:var(--fs-sm)] text-ink/80">{where}</span>}
          </div>
        )
        if (!full) return <div key={w.en + where}>{row}</div>
        // Tap or click shows MetMalaysia's full text, with districts and sea areas.
        return (
          <Popover key={w.en + where}>
            <PopoverTrigger asChild><button type="button" className="block w-full focus-visible:outline-2 focus-visible:outline-accent" aria-label={t('{{what}}: details', { what })}>{row}</button></PopoverTrigger>
            <PopoverContent align="end" className="w-[min(92vw,24rem)] p-3">
              <p className="text-[14px] font-semibold text-hot">{what}</p>
              <p className="mt-0.5 font-mono text-[11.5px] text-muted">{untilLabel(w.to)}</p>
              <p className="mt-2 max-h-[50vh] overflow-auto text-[13px] leading-snug">{full}</p>
              <p className="mt-2 font-mono text-[10.5px] uppercase tracking-wide text-muted">{t('Source')}: MetMalaysia</p>
            </PopoverContent>
          </Popover>
        )
      })}
      {cities.map((w) => {
        const { Icon, tone } = wxIcon(w.summary)
        const words = wxWords(w.summary, w.when, ms)
        const left = ((w.lo - lo) / span) * 100
        const width = ((w.hi - w.lo) / span) * 100
        return (
          <div key={w.label} title={`${w.label}: ${words.note}, ${w.lo}–${w.hi}°`}
            className="grid h-[var(--row)] grid-cols-[1.2em_calc(var(--fs)*4.1)_minmax(0,1fr)_1.5em_calc(var(--fs)*3)_1.5em] items-center gap-x-1.5 border-b border-line px-[var(--pad)]">
            <Icon className={cn('size-[1.15em]', tone)} strokeWidth={1.35} aria-hidden />
            <span className="font-mono text-[length:var(--fs-label)]">{w.label}</span>
            <span className="fade-end font-mono text-[length:var(--fs-sm)] text-muted">{words.short}</span>
            <span className="text-right font-mono text-[length:var(--fs-sm)] tabular-nums text-muted">{w.lo}°</span>
            {/* The coloured part runs from the city's low to its high; the colours belong to the whole scale, so a hotter city shows warmer. */}
            <span className="relative h-[4px] rounded-full bg-line" aria-label={`${w.lo}° – ${w.hi}°`}>
              <span className="absolute inset-y-0 rounded-full"
                style={{ left: `${left}%`, width: `${width}%`, backgroundImage: 'linear-gradient(90deg, var(--wx-cool), var(--wx-warm))', backgroundSize: `${(100 / width) * 100}% 100%`, backgroundPosition: `${(left / (100 - width || 1)) * 100}% 0` }} />
            </span>
            <span className="text-[length:var(--fs)] tabular-nums">{w.hi}°</span>
          </div>
        )
      })}
    </>
  )
}

// Prayer times, with the next one marked.
function SolatRows({ times, now: nowMs }: { times: { name: string; t: number }[]; now: number }) {
  const now = nowMs / 1000
  const next = times.find((p) => p.t > now && p.name !== 'Syuruk')
  return (
    <>
      {times.map((p) => {
        const isNext = p === next
        return (
          <div key={p.name} className={cn('grid h-[var(--row)] grid-cols-[calc(var(--fs)*5.2)_minmax(0,1fr)_auto] items-center border-b border-line px-[var(--pad)]', isNext && 'bg-panel-2')}>
            <span className={cn('font-mono text-[length:var(--fs-label)]', p.name === 'Syuruk' && 'text-muted')}>{p.name}</span>
            <span className="font-mono text-[length:var(--fs-sm)] text-muted">{isNext ? t('Next') : p.name === 'Syuruk' ? t('Sunrise') : ''}</span>
            <span className={cn('text-[length:var(--fs)] tabular-nums', isNext && 'font-semibold')}>{clock(p.t * 1000)}</span>
          </div>
        )
      })}
    </>
  )
}
type Src = { tag: string; name: string; detail: string; licence?: string }
type Cell = 'age' | 'label' | 'note' | 'text' | 'tag' | 'value'

// A placeholder row the same height and layout as a real one, so nothing jumps when the data arrives.
function SkeletonRow({ i, cols }: { i: number; cols: Cell[] }) {
  const w = 55 + ((i * 37) % 40) // varied line lengths, the same on every load
  return (
    <div className="flex h-[var(--row)] items-center gap-[var(--gap)] border-b border-line px-[var(--pad)]">
      {cols.map((c) =>
        c === 'age' ? <Skeleton key={c} className="h-[calc(var(--fs-sm)-2px)] w-[calc(var(--age-w)-8px)] shrink-0" /> :
        c === 'label' ? <Skeleton key={c} className="h-[calc(var(--fs-label)-4px)] w-[calc(var(--fs)*4)] shrink-0" /> :
        c === 'note' ? <div key={c} className="min-w-0 flex-1 pl-2"><Skeleton className="h-[calc(var(--fs-sm)-2px)]" style={{ width: `${w - 10}%` }} /></div> :
        c === 'text' ? <div key={c} className="min-w-0 flex-1"><Skeleton className="h-[calc(var(--fs)-4px)]" style={{ width: `${w + 5}%` }} /></div> :
        c === 'tag' ? <Skeleton key={c} className="ml-auto h-[calc(var(--fs-sm)-2px)] w-12 shrink-0" /> :
        <Skeleton key={c} className="ml-auto h-[calc(var(--fs)-3px)] w-14 shrink-0" />,
      )}
    </div>
  )
}

function Block({ ready, skeleton, title, when, src, children }: { ready: boolean; skeleton: { rows: number; cols: Cell[] }; title: string; when: string; src: Src; children: React.ReactNode }) {
  return (
    <section className="border-t-2 border-t-ink/80 not-first:border-t-line">
      <div className="flex h-[var(--hdr)] items-center gap-2 border-b border-line px-[var(--pad)]">
        <h2 className="whitespace-nowrap font-mono text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--track)]">{title}</h2>
        {ready ? (
          <>
            <span className="ml-auto truncate font-mono text-[length:var(--fs-sm)] text-muted">{when}</span>
            <SourcePill src={src} />
          </>
        ) : (
          <Skeleton className="ml-auto h-[calc(var(--fs-sm)-2px)] w-24" />
        )}
      </div>
      {ready ? <div className="rise">{children}</div> : <div aria-hidden>{Array.from({ length: skeleton.rows }, (_, i) => <SkeletonRow key={i} i={i + 3} cols={skeleton.cols} />)}</div>}
    </section>
  )
}

// A tiny source tag, like the citation pills in answer engines. Tap or hover shows where the numbers come from.
function SourcePill({ src }: { src: Src }) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={t('Source: {{name}}', { name: src.name })}
        className="shrink-0 rounded-full bg-panel-2 px-[4px] py-px font-mono text-[7.5px] leading-[11px] tracking-[0.02em] text-muted outline-none hover:text-ink focus-visible:ring-1 focus-visible:ring-ink/50 data-[state=open]:text-ink"
      >
        {src.tag}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">{t('Source')}</p>
        <p className="mt-0.5 text-[14px] font-semibold">{src.name}</p>
        <p className="mt-1 text-[13px] leading-snug text-muted">{src.detail}</p>
        {src.licence && <p className="mt-2 font-mono text-[11px] text-muted">{t('Licence {{l}}', { l: src.licence })}</p>}
      </PopoverContent>
    </Popover>
  )
}

function QuoteRow({ q }: { q: Quote }) {
  if (q.series) {
    // Like a markets list: name, a 7-day line, the price, then the latest move.
    return (
      <div className="grid h-[var(--row)] grid-cols-[calc(var(--fs)*4.3)_minmax(0,1fr)_calc(var(--fs)*4.6)_calc(var(--fs)*3.7)] items-center gap-x-2 border-b border-line px-[var(--pad)]">
        <span className="font-mono text-[length:var(--fs-label)]">{q.label}</span>
        <Spark series={q.series} className="h-[calc(var(--row)*0.55)] w-[var(--side-spark-w)] min-w-0 justify-self-end" />
        <span className="text-right text-[length:var(--fs)] tabular-nums">{q.value}</span>
        <Change series={q.series} className="text-right font-mono text-[length:var(--fs-sm)]" />
      </div>
    )
  }
  return (
    <div className="grid h-[var(--row)] grid-cols-[calc(var(--fs)*5.2)_minmax(0,1fr)_auto] items-center gap-x-2 border-b border-line px-[var(--pad)]">
      <span className="font-mono text-[length:var(--fs-label)]">{q.label}</span>
      <span className="fade-end font-mono text-[length:var(--fs-sm)] text-muted">{t(q.note)}</span>
      <span className="text-[length:var(--fs)]">{q.value}</span>
    </div>
  )
}
