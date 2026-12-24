// Shared types and the hand-kept "Coming up" dates. Live numbers come from the collector's snapshot (see src/live.ts).

// series: oldest to newest, for the small line. The change shown is the last point against the one before.
export type Quote = { label: string; value: string; unit?: string; note: string; short?: string; tag?: string; series?: number[] }

// Hand-kept dates (year-month-day). The page shows the ones in the next 2 weeks and hides the panel when none are left, as the plan says (no official feed). Each one comes from a headline on this page or the public holiday list.
export const COMING_UP = [
  { date: '2026-12-24', what: 'EKVE Section 2 opens, toll-free for a month' },
  { date: '2026-12-25', what: 'Christmas Day, public holiday' },
  { date: '2027-01-01', what: 'New Year’s Day, holiday in most states' },
  { date: '2027-01-01', what: 'Singaporeans must submit the Malaysia Digital Arrival Card' },
]
