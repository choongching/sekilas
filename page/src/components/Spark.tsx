import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts'
import { useId } from 'react'
import { Triangle } from 'lucide-react'
import { cn } from '@/lib/utils'

// Change of the last point against the one before, in percent.
export function changeOf(series?: number[]) {
  if (!series || series.length < 2) return null
  const [prev, last] = series.slice(-2)
  return prev ? ((last - prev) / prev) * 100 : null
}

export function toneOf(pct: number | null) {
  if (pct === null || Math.abs(pct) < 0.005) return 'flat'
  return pct > 0 ? 'up' : 'down'
}

// "▲ 0.13%" or "▼ 0.15%" with a small filled triangle, coloured green or red. Flat reads "0.00%" in grey, with no triangle.
export function Change({ series, className }: { series?: number[]; className?: string }) {
  const pct = changeOf(series)
  if (pct === null) return null
  const tone = toneOf(pct)
  if (tone === 'flat') return <span className={cn('tabular-nums text-muted', className)}>0.00%</span>
  return (
    <span className={cn('inline-flex items-center justify-end gap-[0.3em] tabular-nums', tone === 'up' ? 'text-up' : 'text-hot', className)}
      aria-label={`${tone === 'up' ? 'Up' : 'Down'} ${Math.abs(pct).toFixed(2)}%`}>
      <Triangle className={cn('size-[var(--tri,0.43em)] shrink-0 fill-current', tone === 'down' && 'rotate-180')} strokeWidth={2} strokeLinejoin="round" aria-hidden />
      {Math.abs(pct).toFixed(2)}%
    </span>
  )
}

// A small line with a see-through fill under it, built on Recharts. Green if the last move was up, red if down, grey if flat.
// Both fade in from left to right: the oldest prices are washed out, the latest are at full strength.
// How faint the left end is comes from the Tune panel (--line-fade and --fill-fade), and the fill's overall strength from --spark-fill.
export function Spark({ series, className }: { series?: number[]; className?: string }) {
  const id = useId().replace(/:/g, '')
  if (!series || series.length < 2) return null
  const tone = toneOf(changeOf(series))
  const color = tone === 'up' ? 'var(--up)' : tone === 'down' ? 'var(--down)' : 'var(--muted)'
  const data = series.map((v, i) => ({ i, v }))
  return (
    <div className={cn('pointer-events-none', className)} aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 1, right: 0, bottom: 1, left: 0 }}>
          <defs>
            <linearGradient id={`l${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} style={{ stopOpacity: 'var(--line-fade, 0.2)' }} />
              <stop offset="100%" stopColor={color} stopOpacity={1} />
            </linearGradient>
            <linearGradient id={`f${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} style={{ stopOpacity: 'var(--fill-fade, 0.1)' }} />
              <stop offset="100%" stopColor={color} stopOpacity={1} />
            </linearGradient>
          </defs>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Area type="monotone" dataKey="v" stroke={`url(#l${id})`} strokeWidth={1.25} strokeLinejoin="round" strokeLinecap="round" fill={`url(#f${id})`} isAnimationActive={false} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
