// Sekilas logo options, redrawn Dec 24 from CC's references: bold abstract marks, slanted blades with soft corners,
// one light colour on a deep tile. "Sekilas" means a fleeting glance, so the shapes lean forward and suggest quick motion.
// Soft corners come from drawing each shape with a round-joined stroke in its own fill colour.
import React from 'react'

export const COLORS = [
  { id: 'plum', name: 'Plum', tile: '#3b2a3d', fg: '#ffffff' },
  { id: 'malam', name: 'Malam', tile: '#18202f', fg: '#ffffff' },
  { id: 'hutan', name: 'Hutan', tile: '#1d3a2e', fg: '#ffffff' },
  { id: 'bata', name: 'Bata', tile: '#9a3f2b', fg: '#ffffff' },
  { id: 'kunyit', name: 'Kunyit', tile: '#e2a41c', fg: '#1b1a17' },
  { id: 'pasir', name: 'Pasir', tile: '#e8e2d6', fg: '#1b1a17' },
  { id: 'dakwat', name: 'Dakwat', tile: '#0d0d0c', fg: '#ffffff' },
] as const

const soft = (fill: string, w = 1.8) => ({ fill, stroke: fill, strokeWidth: w, strokeLinejoin: 'round' as const })

type Draw = (fg: string, bg: string) => React.ReactNode
// The Kilas family (CC picked Kilas on Dec 24): two blades, the second the first turned half a circle, meeting at a curved seam so they read as an S.
const pair = (d: string, f: string, w = 1.2) => (<><path d={d} {...soft(f, w)} /><path d={d} {...soft(f, w)} transform="rotate(180 12 12)" /></>)
const KILAS = 'M7.6 2.4H21.8L18.4 8.8C13.4 8.8 8.4 10.2 3.2 13.6Z'
export const MARKS: { id: string; name: string; hint: string; draw: Draw }[] = [
  { id: 'asal', name: 'Asal', hint: 'The first Kilas: two swooshes forming an S', draw: (f) => pair(KILAS, f) },
  { id: 'tajam', name: 'Tajam', hint: 'Sharp corners and a steeper lean', draw: (f) => pair('M9 2.4H22L17.6 9.2C12.6 9.4 7.6 10.8 2.4 14Z', f, 0) },
  { id: 'landai', name: 'Landai', hint: 'Wider and flatter, like a fast blur', draw: (f) => pair('M6 4H22.6L20.4 9.4C14.6 9.4 8.4 10.6 1.4 13.2Z', f) },
  { id: 'dalam', name: 'Dalam', hint: 'A deeper sweep between the blades', draw: (f) => pair('M7.6 2.4H21.8L18.6 8.2C12 8.2 6.6 10.6 2.6 15.2Z', f) },
  { id: 'bulat', name: 'Bulat', hint: 'Softer, rounder corners', draw: (f) => pair('M8.4 3.2H21L17.8 8.4C13.2 8.4 8.6 9.6 4 12.4Z', f, 2.6) },
  { id: 'tiga', name: 'Tiga', hint: 'Three blades, like headlines flicking past', draw: (f) => (<>{pair('M9 1.6H21.8L19.6 6.2C15 6.2 10.4 7.4 6 9.6Z', f)}<path d="M19.4 8.2C14.8 8.2 10.2 9.4 5.8 11.6L4.6 15.8C9.2 15.8 13.8 14.6 18.2 12.4Z" {...soft(f)} /></>) },
  { id: 'garis', name: 'Garis', hint: 'One blade drawn as an outline, one solid', draw: (f) => (<><path d={KILAS} fill="none" stroke={f} strokeWidth="1.8" strokeLinejoin="round" /><path d={KILAS} {...soft(f)} transform="rotate(180 12 12)" /></>) },
  { id: 'serong', name: 'Serong', hint: 'Tilted, leaning into the next story', draw: (f) => <g transform="rotate(-14 12 12)">{pair(KILAS, f)}</g> },
]

export const STYLES = [{ id: 'tile', name: 'Tile' }, { id: 'plain', name: 'Plain' }] as const

export function BrandMark({ mark, color, style = 'tile', className, svgRef }: { mark: string; color: string; style?: string; className?: string; svgRef?: React.Ref<SVGSVGElement> }) {
  const m = MARKS.find((x) => x.id === mark) ?? MARKS[0]
  const c = COLORS.find((x) => x.id === color) ?? COLORS[0]
  if (style === 'plain') {
    // No tile: the shape alone in the page's text colour, like a monogram.
    return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={className} aria-hidden>{m.draw('currentColor', 'var(--bg)')}</svg>
  }
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="6" fill={c.tile} />
      {c.id === 'dakwat' && <rect x=".5" y=".5" width="23" height="23" rx="5.5" fill="none" stroke="#ffffff" strokeOpacity=".16" />}
      <g transform="translate(4.32 4.32) scale(.64)">{m.draw(c.fg, c.tile)}</g>
    </svg>
  )
}
