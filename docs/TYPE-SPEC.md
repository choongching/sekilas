# Agate Wire page: type and spacing, measured Dec 23, 2026

Measured from agate.now/wire in a 1440 px wide browser, zoomed 3x to 4x. Agate doesn't expose its CSS to our tools, so font names come from the letter shapes and sizes from measuring. Treat sizes as within about half a pixel.

## Fonts
| Use | Agate | Ours |
|---|---|---|
| Headlines, prices | IBM Plex Sans Condensed (regular; semibold in the Top column) | Same |
| Labels, ages, nav, rates, tickers, column names | IBM Plex Mono (regular, medium; semibold for column names) | Same |
| Wordmark and dialog titles | A serif with a double-storey g, semibold | IBM Plex Serif SemiBold (closest Plex match) |

## Sizes and rhythm
| Part | Size |
|---|---|
| Top bar | 32 px tall. Wordmark about 22 px. Nav and controls in mono 13 px |
| Ticker strip | 43 px tall, cells about 107 px wide. Label mono 11 px medium, caps. Unit mono 10 px muted caps on the right. Value condensed 15 px, tabular figures. Change mono 12 px in red or green |
| Column header | 23 px tall. Name mono semibold 13 px, caps, in the column's colour. Rate ("5/h") and time in mono 12 to 13 px muted. A 2 px rule in the column's colour on top |
| Headline row | 19.5 px pitch with a 1 px hairline between rows. Age mono 12 px muted, 5 px from the left edge, in a 33 px slot. Headline condensed 14 px, one line, cut with an ellipsis |
| Grid | No gaps, 1 px dividers. Side panel about a quarter of the width |
| Side panel | Block names condensed semibold 14 px caps. Symbols mono 12.5 px. Values condensed 14 px tabular |
| Footer | 20 px tall, mono 11.5 px muted |

## Colours
| | Paper (light) | Ink (dark) |
|---|---|---|
| Ground | #f4f1ea | #0f0f0e |
| Hairlines | #d9d4c8 | #2b2a27 |
| Text | #1b1a17 | #ecebe6 |
| Muted | #6f6c64 | #8b8a85 |
| Down / up | #b42318 / #1c7a3e | #ff6b5e / #3fb871 |

Our page follows the viewer's light or dark setting: light uses paper, dark uses ink. Column colours keep our 7 desks, picked in the same muted range as Agate's.

## What we kept from our spec
Outlet name on every row (the safe display rule needs it), so rows carry a short mono outlet name on the right, which Agate leaves out.

## CC's tuned default (Dec 23, 10:37 pm)
This is the page's default (Large text, Roomy spacing): headline 15 px, age and outlet 11.5 px, column names 15 px with 0.02 em letter spacing, rows 34.5 px, column headers 37 px, 7 rows per column (updated 11:40 pm, file cc-settings-sekilas-2026-12-23.json), 10 px side margin, 37 px age column, 4 px gap after age, 300 px side panel (CC asked for it narrower at 10:38 pm; was 380), 40 px top bar, 52 px price strip with 124 px cells and 17 px prices.
