// The phone header (below the md breakpoint). Options compared with CC on Dec 24:
//   a: one compact bar, and one settings sheet for everything
//   b: compact bar, with the headline language as chips you can see and tap
//   c: a slim top bar that hides as you scroll, and a bottom toolbar in thumb reach
import React, { useEffect, useState } from 'react'
import { Check, Languages, Moon, SlidersHorizontal, Sun, Monitor, Type } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { t } from '@/i18n'

export type MhVariant = 'a' | 'b' | 'c'
// CC picked option a ("one button") on Dec 24, 7:43 pm, so every phone gets it. ?mh=b or ?mh=c still shows the others for comparison.
export const MH: MhVariant = (() => {
  try { const v = new URLSearchParams(location.search).get('mh'); return v === 'b' || v === 'c' ? v : 'a' } catch { return 'a' }
})()

type Lang = 'all' | 'en' | 'ms' | 'ta' | 'zh'
type Theme = 'system' | 'light' | 'dark'
type Size = 's' | 'm' | 'l'
export type MhProps = {
  logo: React.ReactNode; when: React.ReactNode; status: React.ReactNode
  lang: Lang; setLang: (l: Lang) => void; langs: { id: Lang; label: string; native?: string }[]; count: (l: Lang) => number
  ui: 'en' | 'ms'; setUi: (l: 'en' | 'ms') => void
  size: Size; setSize: (s: Size) => void
  theme: Theme; setTheme: (t: Theme) => void
}

const SHORT: Record<Lang, string> = { all: 'All', en: 'English', ms: 'Melayu', zh: '中文', ta: 'தமிழ்' }

// One row of equal buttons, 44 px tall, for a single choice.
function Segmented<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: { id: T; label: React.ReactNode; aria?: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-1 rounded-lg bg-panel-2 p-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
      {items.map((i) => (
        <button key={i.id} type="button" role="radio" aria-checked={value === i.id} aria-label={i.aria} onClick={() => onChange(i.id)}
          className={cn('flex h-11 items-center justify-center gap-1.5 rounded-md text-[15px] transition-colors', value === i.id ? 'bg-bg font-semibold text-ink shadow-sm' : 'text-muted')}>
          {i.label}
        </button>
      ))}
    </div>
  )
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="px-4 pt-5">
      <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-muted">{title}</h3>
      {hint && <p className="mt-0.5 text-[13px] text-muted">{hint}</p>}
      <div className="mt-2.5">{children}</div>
    </section>
  )
}

function HeadlineLangList({ p }: { p: MhProps }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-line">
      {p.langs.map((l) => {
        const n = p.count(l.id), off = n === 0 && l.id !== p.lang
        return (
          <button key={l.id} type="button" disabled={off} onClick={() => p.setLang(l.id)}
            className={cn('flex min-h-12 items-center gap-3 border-b border-line px-3 text-left last:border-b-0', off && 'opacity-40')}>
            <span className="flex-1 text-[16px]">{t(l.label)}{l.native && <span className="ml-2 text-muted" lang={l.id}>{l.native}</span>}</span>
            <span className="font-mono text-[13px] text-muted">{n || t('none yet')}</span>
            <Check className={cn('size-5', p.lang === l.id ? 'text-ink' : 'invisible')} strokeWidth={1.75} aria-hidden />
          </button>
        )
      })}
    </div>
  )
}

const sizeItems = [
  { id: 's' as Size, label: <span className="text-[13px]">Aa</span>, aria: 'Small' },
  { id: 'm' as Size, label: <span className="text-[16px]">Aa</span>, aria: 'Medium' },
  { id: 'l' as Size, label: <span className="text-[20px]">Aa</span>, aria: 'Large' },
]
const themeItems = [
  { id: 'system' as Theme, label: <><Monitor className="size-4" strokeWidth={1.5} />{t('Auto')}</> },
  { id: 'light' as Theme, label: <><Sun className="size-4" strokeWidth={1.5} />{t('Light')}</> },
  { id: 'dark' as Theme, label: <><Moon className="size-4" strokeWidth={1.5} />{t('Dark')}</> },
]

function SettingsBody({ p, parts }: { p: MhProps; parts: ('headlines' | 'ui' | 'size' | 'theme')[] }) {
  return (
    <>
      {parts.includes('headlines') && <Section title={t('Show headlines in')} hint={t('Filters the news. Nothing is translated.')}><HeadlineLangList p={p} /></Section>}
      {parts.includes('ui') && <Section title={t('Page language')} hint={t('Menus and labels only.')}><Segmented label={t('Page language')} value={p.ui} onChange={p.setUi} items={[{ id: 'en', label: 'English' }, { id: 'ms', label: 'Bahasa Malaysia' }]} /></Section>}
      {parts.includes('size') && <Section title={t('Text size')}><Segmented label={t('Text size')} value={p.size} onChange={p.setSize} items={sizeItems} /></Section>}
      {parts.includes('theme') && <Section title={t('Theme')}><Segmented label={t('Theme')} value={p.theme} onChange={p.setTheme} items={themeItems} /></Section>}
    </>
  )
}

function SheetShell({ title, trigger, children }: { title: string; trigger: React.ReactNode; children: React.ReactNode }) {
  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <div className="flex items-center justify-between px-4 pt-3">
          <SheetTitle className="text-[19px] font-semibold">{title}</SheetTitle>
          <SheetClose className="h-11 rounded-md px-3 text-[16px] font-semibold text-accent">{t('Done')}</SheetClose>
        </div>
        <SheetDescription className="sr-only">{title}</SheetDescription>
        {children}
        <div className="h-4" />
      </SheetContent>
    </Sheet>
  )
}

const iconBtn = 'relative grid size-11 shrink-0 place-items-center rounded-md text-ink active:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent'
const Dot = () => <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-accent" />

// The slim brand row every option shares: logo and wordmark, and the "as of" time under it.
function Brand({ p }: { p: MhProps }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start justify-center leading-none">
      <div className="flex">{p.logo}</div>
      <span className="mt-1 flex min-w-0 items-center gap-2 truncate pl-[1px] text-[12px] text-muted">{p.when}{p.status}</span>
    </div>
  )
}

export function MobileHeader({ v, p }: { v: MhVariant; p: MhProps }) {
  const filtered = p.lang !== 'all'

  if (v === 'a') return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-bg pl-3 pr-1">
      <Brand p={p} />
      <SheetShell title={t('Settings')} trigger={
        <button type="button" className={iconBtn} aria-label={t('Settings')}><SlidersHorizontal className="size-[22px]" strokeWidth={1.5} />{filtered && <Dot />}</button>
      }>
        <SettingsBody p={p} parts={['headlines', 'ui', 'size', 'theme']} />
      </SheetShell>
    </header>
  )

  if (v === 'b') return (
    <>
      <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line bg-bg pl-3 pr-1">
        <Brand p={p} />
        <button type="button" className={cn(iconBtn, 'flex w-auto items-center whitespace-nowrap px-2 font-mono text-[13px] tracking-[0.04em]')} onClick={() => p.setUi(p.ui === 'en' ? 'ms' : 'en')} aria-label={t('Interface language')}>
          <span className={p.ui === 'en' ? 'text-ink' : 'text-muted'}>EN</span><span className="mx-1 text-muted">/</span><span className={p.ui === 'ms' ? 'text-ink' : 'text-muted'}>BM</span>
        </button>
        <SheetShell title={t('Reading')} trigger={<button type="button" className={iconBtn} aria-label={t('Reading preferences')}><Type className="size-[22px]" strokeWidth={1.5} /></button>}>
          <SettingsBody p={p} parts={['size', 'theme']} />
        </SheetShell>
      </header>
      {/* The headline filter, out where it can be seen: one swipeable row of chips. */}
      <div role="radiogroup" aria-label={t('Show headlines written in')} className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line bg-bg px-3 py-2">
        {p.langs.map((l) => {
          const n = p.count(l.id), on = p.lang === l.id
          if (n === 0 && !on) return null
          return (
            <button key={l.id} type="button" role="radio" aria-checked={on} onClick={() => p.setLang(l.id)}
              className={cn('flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[14px]', on ? 'border-ink bg-ink text-bg' : 'border-line text-ink')}>
              <span lang={l.id === 'all' ? undefined : l.id}>{l.id === 'all' ? t('All') : SHORT[l.id]}</span>
              <span className={cn('font-mono text-[12px]', on ? 'text-bg/70' : 'text-muted')}>{n}</span>
            </button>
          )
        })}
      </div>
    </>
  )

  // c: top bar slides away while you scroll down and comes back when you scroll up; the toolbar stays in thumb reach.
  return <OptionC p={p} />
}

function OptionC({ p }: { p: MhProps }) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const on = () => { const y = window.scrollY; setHidden(y > 80 && y > last); last = y }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const tool = 'flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] text-muted active:bg-panel-2'
  return (
    <>
      <header className={cn('sticky top-0 z-20 flex h-12 items-center border-b border-line bg-bg px-3 transition-transform duration-200', hidden && '-translate-y-full')}>
        <Brand p={p} />
      </header>
      <nav aria-label={t('Settings')} className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <SheetShell title={t('Show headlines in')} trigger={
          <button type="button" className={cn(tool, 'relative')}><Languages className="size-[22px] text-ink" strokeWidth={1.5} />{p.lang === 'all' ? t('All languages') : SHORT[p.lang]}{p.lang !== 'all' && <Dot />}</button>
        }>
          <SettingsBody p={p} parts={['headlines', 'ui']} />
        </SheetShell>
        <SheetShell title={t('Text size')} trigger={<button type="button" className={tool}><Type className="size-[22px] text-ink" strokeWidth={1.5} />{t('Text size')}</button>}>
          <SettingsBody p={p} parts={['size']} />
        </SheetShell>
        <button type="button" className={tool} onClick={() => p.setTheme(document.documentElement.getAttribute('data-theme') === 'dark' || (p.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'light' : 'dark')}>
          <Moon className="size-[22px] text-ink" strokeWidth={1.5} />{t('Theme')}
        </button>
      </nav>
      <div aria-hidden className="h-0" />
    </>
  )
}
