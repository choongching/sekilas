-- Sekilas collector database (Cloudflare D1). The collector also creates two small tables itself: meta and snapshot.
-- Stores only what the safe display rule allows: headline, link, outlet, times. No summaries or article text.
CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,            -- hash of the cleaned article link
  outlet TEXT NOT NULL,           -- outlet id from feeds.json
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  lang TEXT,                      -- our own guess: ms, en, zh, ta or ?
  feed_lang TEXT,                 -- what the feed itself claimed, if anything
  published_at TEXT,              -- outlet's time, after any time zone fix (UTC ISO)
  raw_published TEXT,             -- the outlet's time string as given
  tz_fix INTEGER DEFAULT 0,       -- 0 none, 1 moved back 8 h (Malaysia time labelled as GMT), 2 still in the future
  first_seen TEXT NOT NULL        -- when we first saw it (UTC ISO)
);
CREATE INDEX IF NOT EXISTS items_first_seen ON items(first_seen);
CREATE INDEX IF NOT EXISTS items_outlet ON items(outlet, first_seen);

CREATE TABLE IF NOT EXISTS fetches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  outlet TEXT NOT NULL,
  at TEXT NOT NULL,
  status INTEGER,                 -- HTTP status, 0 if the request failed
  ms INTEGER,
  items INTEGER,                  -- items in the feed
  new_items INTEGER,
  error TEXT
);
CREATE INDEX IF NOT EXISTS fetches_outlet ON fetches(outlet, at);
