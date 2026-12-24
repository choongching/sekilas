import { SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type TuneKey =
  | 'fs' | 'fsSm' | 'fsLabel' | 'row' | 'hdr' | 'rows' | 'pad' | 'ageW' | 'gap'
  | 'bar' | 'tick' | 'tickW' | 'tickFs' | 'side' | 'track'
  | 'tickLabel' | 'tickTag' | 'tickChg' | 'tickPad' | 'tickGap' | 'tickLineGap' | 'sparkH' | 'sparkW' | 'sparkFill' | 'tri' | 'sideSparkW' | 'lineFade' | 'fillFade'
export type Tune = Record<TuneKey, number>

// One control per setting. Units: px unless noted.
export const CONTROLS: { tab: string; group: string; items: { key: TuneKey; label: string; min: number; max: number; step: number; unit: string }[] }[] = [
  { tab: 'Type', group: 'Type', items: [
    { key: 'fs', label: 'Headline size', min: 11, max: 22, step: 0.5, unit: 'px' },
    { key: 'fsSm', label: 'Age and outlet size', min: 9, max: 18, step: 0.5, unit: 'px' },
    { key: 'fsLabel', label: 'Column name size', min: 10, max: 20, step: 0.5, unit: 'px' },
    { key: 'track', label: 'Column name letter spacing', min: 0, max: 0.2, step: 0.01, unit: 'em' },
  ] },
  { tab: 'Columns', group: 'Rows and columns', items: [
    { key: 'row', label: 'Row height', min: 16, max: 44, step: 0.5, unit: 'px' },
    { key: 'hdr', label: 'Column header height', min: 18, max: 44, step: 1, unit: 'px' },
    { key: 'rows', label: 'Rows per column, with peek', min: 5, max: 24, step: 0.05, unit: '' },
    { key: 'pad', label: 'Side margin inside columns', min: 0, max: 24, step: 1, unit: 'px' },
    { key: 'ageW', label: 'Age column width', min: 18, max: 80, step: 1, unit: 'px' },
    { key: 'gap', label: 'Gap after age', min: 0, max: 20, step: 1, unit: 'px' },
    { key: 'side', label: 'Side panel width', min: 220, max: 520, step: 5, unit: 'px' },
  ] },
  { tab: 'Top strip', group: 'Top bar and price strip', items: [
    { key: 'bar', label: 'Top bar height', min: 24, max: 64, step: 1, unit: 'px' },
    { key: 'tick', label: 'Strip height', min: 32, max: 110, step: 1, unit: 'px' },
    { key: 'tickW', label: 'Cell width', min: 90, max: 240, step: 1, unit: 'px' },
    { key: 'tickPad', label: 'Cell side padding', min: 0, max: 24, step: 1, unit: 'px' },
    { key: 'tickLabel', label: 'Name size (USD/MYR)', min: 8, max: 18, step: 0.5, unit: 'px' },
    { key: 'tickTag', label: 'Tag size (DAILY)', min: 7, max: 16, step: 0.5, unit: 'px' },
    { key: 'tickFs', label: 'Price size', min: 11, max: 28, step: 0.5, unit: 'px' },
    { key: 'tickChg', label: 'Change size', min: 8, max: 18, step: 0.5, unit: 'px' },
    { key: 'tickGap', label: 'Gap: name to price', min: 0, max: 16, step: 0.5, unit: 'px' },
    { key: 'tickLineGap', label: 'Gap: price to line', min: 0, max: 16, step: 0.5, unit: 'px' },
    { key: 'sparkH', label: 'Line chart height', min: 0, max: 40, step: 1, unit: 'px' },
  ] },
  { tab: 'Lines', group: 'Lines and changes, in the strip and side panels', items: [
    { key: 'sparkW', label: 'Line thickness', min: 0.5, max: 3, step: 0.25, unit: 'px' },
    { key: 'sparkFill', label: 'Fill strength under the line', min: 0, max: 0.5, step: 0.01, unit: '' },
    { key: 'lineFade', label: 'Line strength at the oldest end', min: 0, max: 1, step: 0.05, unit: '' },
    { key: 'fillFade', label: 'Fill strength at the oldest end', min: 0, max: 1, step: 0.05, unit: '' },
    { key: 'tri', label: 'Triangle size', min: 0.2, max: 1, step: 0.01, unit: 'em' },
    { key: 'sideSparkW', label: 'Side panel line width', min: 20, max: 100, step: 5, unit: '%' },
  ] },
]

export function toCss(t: Tune): React.CSSProperties {
  return {
    '--fs': `${t.fs}px`, '--fs-sm': `${t.fsSm}px`, '--fs-label': `${t.fsLabel}px`, '--track': `${t.track}em`,
    '--row': `${t.row}px`, '--hdr': `${t.hdr}px`, '--rows': t.rows, '--pad': `${t.pad}px`,
    '--age-w': `${t.ageW}px`, '--gap': `${t.gap}px`, '--side': `${t.side}px`,
    '--bar': `${t.bar}px`, '--tick': `${t.tick}px`, '--tick-w': `${t.tickW}px`, '--tick-fs': `${t.tickFs}px`,
    '--tick-label': `${t.tickLabel}px`, '--tick-tag': `${t.tickTag}px`, '--tick-chg': `${t.tickChg}px`, '--tick-pad': `${t.tickPad}px`,
    '--tick-gap': `${t.tickGap}px`, '--tick-line-gap': `${t.tickLineGap}px`, '--spark-h': `${t.sparkH}px`,
    '--spark-w': `${t.sparkW}px`, '--spark-fill': t.sparkFill, '--tri': `${t.tri}em`, '--side-spark-w': `${t.sideSparkW}%`, '--line-fade': t.lineFade, '--fill-fade': t.fillFade,
  } as React.CSSProperties
}

export function Tuner({ value, base, onChange, onReset }: { value: Tune; base: Tune; onChange: (k: TuneKey, v: number) => void; onReset: () => void }) {
  const [copied, setCopied] = useState('')
  const [open, setOpen] = useState(() => { try { return new URLSearchParams(location.search).has('tune') || localStorage.getItem('wire-tune-open') === '1' } catch { return false } })
  const toggle = (v: boolean) => { setOpen(v); try { localStorage.setItem('wire-tune-open', v ? '1' : '0') } catch { /* private mode */ } }
  const json = JSON.stringify(value, null, 2)
  const [tab, setTab] = useState(() => { try { return localStorage.getItem('wire-tune-tab') || 'Top strip' } catch { return 'Top strip' } })
  useEffect(() => { try { localStorage.setItem('wire-tune-tab', tab) } catch { /* private mode */ } }, [tab])
  const copy = () => {
    navigator.clipboard?.writeText(json).then(() => setCopied('Copied')).catch(() => setCopied('Copy blocked here: select the text below'))
  }
  if (!open) {
    return (
      <button onClick={() => toggle(true)} className="fixed bottom-8 right-3 z-40 flex h-11 items-center gap-2 border border-line bg-bg px-3 font-mono text-[13px] shadow-lg hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent">
        <SlidersHorizontal className="size-4" aria-hidden /> Tune
      </button>
    )
  }
  return (
    <div role="dialog" aria-label="Tune spacing and margins" className="fixed bottom-8 right-3 z-40 flex max-h-[min(78dvh,720px)] w-[min(340px,calc(100vw-24px))] flex-col border border-line bg-bg font-mono text-[13px] shadow-2xl">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="font-semibold">Tune</span>
        <button onClick={() => toggle(false)} aria-label="Close tuning panel" className="grid size-8 place-items-center hover:bg-panel-2"><X className="size-4" /></button>
      </div>
      {/* One tab per area of the page, so no group hides below the fold. */}
      <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="flex w-full shrink-0 border-b border-line px-1">
          {CONTROLS.map((g) => (
            <TabsTrigger key={g.tab} value={g.tab} className="h-9 flex-1 px-1 text-[12.5px] font-normal">{g.tab}</TabsTrigger>
          ))}
        </TabsList>
        <ScrollArea className="min-h-0 flex-1">
          {CONTROLS.map((g) => (
            <TabsContent key={g.tab} value={g.tab} className="px-3 pb-3 pt-2">
              <h3 className="pb-1 text-[11.5px] uppercase tracking-[0.04em] text-muted">{g.group}</h3>
              {g.items.map((c) => {
                const v = value[c.key]
                const changed = v !== base[c.key]
                return (
                  <label key={c.key} className="block py-1">
                    <span className="flex items-baseline justify-between">
                      <span className={changed ? 'text-ink' : 'text-muted'}>{c.label}</span>
                      <span className="tabular-nums">{c.unit === 'em' || c.step < 0.1 ? v.toFixed(2) : v}{c.unit}</span>
                    </span>
                    <Slider id={`tune-${c.key}`} min={c.min} max={c.max} step={c.step} value={[v]} onValueChange={([n]) => onChange(c.key, Math.round(n * 100) / 100)} aria-label={c.label} />
                  </label>
                )
              })}
            </TabsContent>
          ))}
          <div className="px-3 pb-2">
            <textarea readOnly value={json} aria-label="Current settings" className="h-24 w-full resize-none border border-line bg-panel-2 p-2 text-[12px] text-muted" />
          </div>
        </ScrollArea>
      </Tabs>
      <div className="flex items-center gap-2 border-t border-line px-3 py-2">
        <button onClick={copy} className="h-9 flex-1 border border-line hover:bg-panel-2">Copy settings</button>
        <button onClick={onReset} className="h-9 flex-1 border border-line hover:bg-panel-2">Reset</button>
      </div>
      {copied && <p className="px-3 pb-2 text-[12px] text-muted">{copied}</p>}
    </div>
  )
}
