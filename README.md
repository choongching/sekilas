<p align="center"><img src="docs/logo.svg" width="64" alt="Sekilas logo"></p>

# Sekilas

**The latest Malaysian headlines, all on one page.**

Live at **https://sekilas-7w9.pages.dev**

![Sekilas on a laptop, dark mode](docs/screens/desktop-dark.png)

<table>
<tr>
<td width="62%"><img src="docs/screens/desktop-light.png" alt="Sekilas in light mode"></td>
<td><img src="docs/screens/phone-dark.png" alt="Sekilas on a phone"></td>
</tr>
<tr><td align="center">Light mode</td><td align="center">On a phone</td></tr>
</table>

## What is Sekilas?

*Sekilas* means "at a glance" in Malay, and that's the whole idea.

Malaysian news is spread across dozens of sites in four languages. Checking the news usually means opening Malaysiakini, then The Star, then Berita Harian, then Harian Metro, each with its own pop-ups and autoplay videos. Sekilas puts all of those headlines on one quiet, dense page, sorted into columns, with how old each one is. You can see what's happening in a few seconds, and tap any headline to read the full story on the outlet's own site.

It also shows the small things people check every day: the ringgit, fuel prices, the weather in five cities, weather warnings and prayer times for Kuala Lumpur.

A few promises:

- **Headline and link only.** Sekilas never copies article text, summaries or photos. Every headline sends you to the outlet that wrote it.
- **No ads, no sign-in, no cookies.** Your reading settings stay in your own browser.
- **Free to run.** Everything runs on Cloudflare's free plan.
- **Small and indie.** It's a side project, inspired by the wire page on agate.now, rebuilt for Malaysia.

## A tour of the page

### The top bar

![The top bar](docs/screens/closeup-header.png)

From left to right:

- **Logo and "As of" time.** Shows when the headlines were last collected, in Malaysia time. If updates stop, a small red note appears beside it, for example "Updates paused until 8 am".
- **Headlines in.** A filter for the language a headline is written in: all languages, English, Malay, Chinese or Tamil. It filters the news. It doesn't translate anything. The number beside each language shows how many headlines there are.
- **EN / BM.** Switches the page's own words (menus, labels, column names) between English and Bahasa Malaysia. Headlines always stay in the language they were written in.
- **Sun or moon.** Light or dark mode.
- **Aa.** Reading settings: type size (small, medium, large), spacing (compact or roomy) and theme (auto, light, dark). Auto follows your device.
- **Column buttons.** On a wide screen, show the headlines in 1, 2 or 3 columns.

<table>
<tr>
<td><img src="docs/screens/closeup-reading.png" alt="Reading settings menu"></td>
<td><img src="docs/screens/desktop-bm.png" alt="The page with the interface in Bahasa Malaysia"></td>
</tr>
<tr><td align="center">The Aa reading menu</td><td align="center">Interface in Bahasa Malaysia</td></tr>
</table>

#### One, two or three columns

The column buttons change the layout on a wide screen. Two columns is the default.

| 1 column | 2 columns | 3 columns |
| --- | --- | --- |
| ![One column](docs/screens/layout-1col.png) | ![Two columns](docs/screens/layout-2col.png) | ![Three columns](docs/screens/layout-3col.png) |

### The price strip

A row of small cards under the top bar. Each card shows a name, the latest number, the change from the last reading (a small up or down triangle) and a 7-point line.

- **Ringgit:** USD, SGD, EUR and CNY against the ringgit. These are Bank Negara Malaysia's daily 5 pm middle rates, so they're marked "Daily".
- **Fuel:** RON95, BUDI95 (the subsidised price), RON97 and diesel, per litre. These change once a week, so they're marked "Weekly".

On a narrow screen the strip scrolls sideways and fades at the right edge to show there's more.

![Ringgit cards in the price strip, dark mode](docs/screens/zoom-strip-ringgit-dark.png)
![Fuel cards in the price strip, light mode](docs/screens/zoom-strip-fuel-light.png)

#### The little line charts

Each card and each ringgit row has a small line, a bit like a stock app:

- **Smooth curves** with a soft, see-through fill underneath.
- **Fades from old to new.** The line and fill are faint on the left (oldest) and full strength on the right (latest), so your eye lands on today.
- **Colour tells the direction.** Green when the latest move is up, red when it's down, grey when nothing changed.
- **A small triangle** points up or down beside the change, instead of a plus or minus sign.

| Dark | Light |
| --- | --- |
| ![Fuel lines, dark](docs/screens/zoom-strip-fuel-dark.png) | ![Ringgit lines, light](docs/screens/zoom-strip-ringgit-light.png) |

### The headline columns

There are seven columns, each with its own colour:

| Column | What goes in it |
| --- | --- |
| Politics | Government, parties, elections, Parliament |
| Nation | Crime, courts, schools, accidents, local news |
| Business & markets | Companies, Bursa, the economy, jobs |
| World | News from outside Malaysia |
| Sport | Football, badminton and everything else |
| Entertainment & life | Celebrities, food, travel, lifestyle |
| Tech & motoring | Gadgets, apps, cars and bikes |

In each column:

- **Each row** is one headline, newest first, with its age on the left ("8m", "2h").
- **The column header** says how busy it is, like "22 new in 1h", or "Latest 3h ago" when it's quiet.
- **Long headlines** fade out at the end instead of being cut off with "...".
- **Breaking** news gets a small red "Breaking" label, and videos get a small camera icon.
- **The same story** from several outlets shows once, with a small stack icon and a number for how many other outlets ran it.
- **Hovering** over a headline (on a laptop) opens a small card with the outlet's name, the full headline, the exact time and which other outlets have the story.

Outlet names aren't shown in the rows, to keep the page calm. They're in the hover card.

![A headline column](docs/screens/closeup-column.png)

#### The hover card

Rest the pointer on any headline to see its details without leaving the page. The card stays inside its own column, as wide as the row, so it never covers the column next to it.

| Dark | Light |
| --- | --- |
| ![Hover card, dark](docs/screens/zoom-hover-dark.png) | ![Hover card, light](docs/screens/zoom-hover-light.png) |

On a phone, the columns become tabs you swipe through, one column at a time, and the side panels sit below.

| Headlines | Side panels |
| --- | --- |
| <img src="docs/screens/phone-light.png" width="300" alt="Phone, headlines"> | <img src="docs/screens/phone-panels.png" width="300" alt="Phone, side panels"> |

### The side panel

On the right on a laptop, and below the headlines on a phone. Each block has a tiny source label in its corner. Tap it to see where the numbers come from.

- **Ringgit.** The same four rates as the strip, with a 7-day line for each.

  | Dark | Light |
  | --- | --- |
  | ![Ringgit panel, dark](docs/screens/zoom-ringgit-dark.png) | ![Ringgit panel, light](docs/screens/zoom-ringgit-light.png) |

- **Waktu solat.** Today's prayer times for Kuala Lumpur and Putrajaya (JAKIM zone WLY01), with the next prayer highlighted.

  <img src="docs/screens/closeup-solat.png" width="420" alt="Prayer times panel">

- **Weather.** Any MetMalaysia warnings in force come first, as red rows. Then five cities (KL, Penang, JB, Kuching, KK), each with an icon, a short forecast and a coloured bar from the day's low to its high. Before 6 pm it shows today; after 6 pm, tomorrow. The coloured bars share one scale, so a hotter city shows a warmer, further-right bar at a glance.

  | Dark | Light |
  | --- | --- |
  | ![Weather panel, dark](docs/screens/zoom-weather-dark.png) | ![Weather panel, light](docs/screens/zoom-weather-light.png) |

  Tap the tiny source label on any panel to see where its numbers come from:

  <img src="docs/screens/closeup-source.png" width="420" alt="Source details for the weather panel">

- **Bursa today.** Market headlines from the outlets on the page. Live share prices need a paid licence from Bursa Malaysia, so these are headlines only.
  <img src="docs/screens/closeup-bursa.png" width="420" alt="Bursa today panel">

- **Coming up.** A short, hand-picked list of dates in the next two weeks, like public holidays. It hides itself when there's nothing coming up.

### Loading and updates

While the page loads, each section shows grey placeholder bars in the same shape as the real thing, then fills in one section after another. After that, the page checks for new headlines every 2 minutes, but only while the tab is open and in view.

### The Tune panel

A hidden design panel for fine-tuning the look. Add `?tune` to the end of the address to open it. It has four tabs:

- **Type:** headline size, age size, column name size and letter spacing.
- **Columns:** row height, header height, rows per column, margins, the age column's width and the side panel's width.
- **Top strip:** bar height, card size and padding, and the size of each label and number.
- **Lines:** line thickness, fill under the line, how much the oldest end fades, triangle size and line width in the side panel.

Changes save in your browser. Picking a new size or spacing in the Aa menu resets them. "Copy settings" copies your tuning as text, so it can become the new default.

<img src="docs/screens/closeup-tune.png" width="340" alt="The Tune panel">

## How it works

```
 Malaysian news sites (RSS)      data.gov.my, waktusolat.app
            │                               │
            ▼                               ▼
 ┌──────────────────────────────────────────────────────┐
 │  Collector: a Cloudflare Worker, runs every minute   │
 │  • checks 1/5 of the feeds each minute               │
 │  • fetches ringgit, fuel, weather, prayer times      │
 │  • every 5 min builds one ready-made "snapshot"      │
 │  • every night deletes old rows                      │
 └──────────────────────────┬───────────────────────────┘
                            ▼
                ┌──────────────────────┐
                │  D1 database         │
                │  (malaysia-news)     │
                └──────────┬───────────┘
                           ▼  reads 1 row
 ┌──────────────────────────────────────────────────────┐
 │  Page: Cloudflare Pages                              │
 │  • static React app                                  │
 │  • /api/latest, a tiny read-only Pages Function      │
 └──────────────────────────────────────────────────────┘
                           ▼
                        Readers
```

### The collector (`collector/`)

A Cloudflare Worker on a one-minute schedule.

- **Feeds.** `feeds.json` lists 21 outlets. Each minute the collector checks one fifth of them, so every feed is checked every 5 minutes. It reads each feed's headline, link and time, cleans the headline, guesses the language, fixes outlets that label Malaysia time as GMT, and saves new headlines to D1. It never saves summaries or article text.
- **Market data.** Once an hour, at different minutes so no single run does too much, it fetches the ringgit rates, fuel prices, weather for five cities and prayer times. Weather warnings are fetched every 15 minutes. Visitors never call these sources themselves.
- **Snapshot.** Every 5 minutes it builds one JSON "snapshot": up to 2,500 headlines from the last 30 hours plus all the market data. It's built inside the database with SQL, so it uses almost no Worker time.
- **Clean-up.** Every night at 3 am Malaysia time it deletes headlines older than 30 days and feed logs older than 3 days, in small batches. That keeps the database at around 60 MB.
- **Private views.** `/stats` and `/latest` show feed health and recent headlines, and need a secret key (`STATS_KEY`, set with `wrangler secret put`). The key is not in this repo.

### The page (`page/`)

- **Stack:** React 18, TypeScript, Vite, Tailwind CSS 4, shadcn/ui on Radix, lucide icons, i18next for EN/BM, IBM Plex fonts.
- **`functions/api/latest.js`:** a Pages Function that reads the snapshot row from D1 and sends it as is. It sends an ETag, so when nothing has changed the browser gets a tiny "not modified" answer. It only reads, never writes.
- **`src/live.ts`:** loads the snapshot, checks again every 2 minutes while the tab is visible, and turns the raw market data into what the panels show (including short English versions of MetMalaysia's Malay forecasts).
- **`src/lib/clean.js` and `display.js`:** clean headlines and sort them into the seven columns.
- **`src/data/preview-snapshot.json`:** a small sample snapshot, used only by the preview build (`npm run build:preview`), which runs without a server.

## Staying on the free plan

Everything fits Cloudflare's free plan, measured on the running collector in December 2026:

| Limit (free plan) | Sekilas uses |
| --- | --- |
| Workers: 100,000 requests a day | About 1,440 a day for the collector, plus 1 per open tab every 2 minutes |
| Workers: 50 subrequests per run | 19 at most |
| D1: 5 million rows read a day | About 1.4 million |
| D1: 100,000 rows written a day | About 25,000, including clean-up |
| D1: 500 MB per database | About 60 MB once the clean-up settles |
| Pages: static files | Free and unlimited |

If the daily request limit is ever reached, the page says "Updates paused until 8 am" (when Cloudflare's daily count resets) and keeps showing the last headlines.

## Sources and credits

- **Headlines** belong to the outlets that published them. Sekilas shows the headline and a link only. Outlets: Astro Awani, Berita Harian, Berita RTM, Bernama, BusinessToday, Focus Malaysia, Free Malaysia Today, Harakah, Harian Metro, Kosmo!, Lowyat.NET, Makkal Osai, Malay Mail, Malaysiakini, New Straits Times, Paul Tan, SAYS, The Sun, The Vibes, Utusan Malaysia and Vanakkam Malaysia.
- **Ringgit rates:** Bank Negara Malaysia, through [data.gov.my](https://data.gov.my), CC BY 4.0.
- **Fuel prices:** Ministry of Finance, through data.gov.my, CC BY 4.0.
- **Weather and warnings:** MetMalaysia, through data.gov.my, CC BY 4.0.
- **Prayer times:** JAKIM e-Solat, through [waktusolat.app](https://waktusolat.app).
- **Design reference:** the wire page on agate.now.

If you run an outlet listed here and would rather not be included, open an issue and it will be taken off.

**Known gaps:** a few outlets block automated readers (Guang Ming, See Hua, MalaysiaGazette, Borneo Post and Buletin TV3), so they aren't included. That's why there are no Chinese headlines yet.

## Run it yourself

You need a free Cloudflare account and Node.js 20 or newer. Wrangler (Cloudflare's command line tool) runs through `npx`, so there's nothing else to install.

**1. Create the database and the collector**

```
cd collector
npx wrangler login
npx wrangler d1 create malaysia-news
```

Copy the `database_id` it prints into `collector/wrangler.toml` and `page/wrangler.toml`. Then:

```
npx wrangler d1 execute malaysia-news --remote --file schema.sql
npx wrangler secret put STATS_KEY
npx wrangler deploy
```

Wait 5 minutes for the first snapshot.

**2. Build and put up the page**

```
cd ../page
npm install
npm run build
npx wrangler pages project create sekilas --production-branch main
npx wrangler pages deploy dist --branch main
```

Wrangler prints your page's address. To turn on visitor counts, open the project in the Cloudflare dashboard, then Metrics, and enable Web Analytics (it doesn't use cookies).

**Working on the page locally**

```
cd page
npm install
npm run dev
```

The dev server has no database, so `/api/latest` won't answer. To see the page with sample data, run `npm run build:preview` and open `dist/index.html` through any static server, or use `npx wrangler pages dev` after `npm run build` to run it against a local copy of the database.

**Testing the collector**

```
cd collector
node test.mjs
```

This runs the collector against an in-memory database with fake feeds (Node 22 or newer). It checks the snapshot, the clean-up, the read address and the subrequest count.

## Repo layout

```
collector/     the Cloudflare Worker that gathers headlines and market data
  worker.js      the collector
  feeds.json     the outlets and their feed addresses
  schema.sql     database tables
  test.mjs       local test with a fake database
page/          the page people see
  src/           React app (App.tsx is the page; live.ts loads data)
  functions/     /api/latest, the read-only Pages Function
docs/          logo, screenshots and the type spec
```

## Licence

The code is under the MIT licence (see `LICENSE`). Headlines belong to their publishers, and the data from data.gov.my is under CC BY 4.0.
