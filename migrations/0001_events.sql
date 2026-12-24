-- One row per thing a visitor does. No IP address, no account, no cookie:
-- `visitor` is a made-up name ("Amazing Otter") the browser picks and keeps.
CREATE TABLE events (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	visitor TEXT,          -- "Amazing Otter"
	kind TEXT NOT NULL,    -- ask | tap | view | click | rate
	chat TEXT,             -- the conversation's title (its first question)
	question TEXT,         -- what they typed or tapped; emails and phone numbers removed
	answer TEXT,           -- the live agent's reply
	topic TEXT,            -- the prepared answer it matched
	outcome TEXT,          -- answered | error | rate_limited | stopped; up | down for a rating
	ms INTEGER,            -- how long the answer took
	tools TEXT,            -- tools the agent used, comma separated
	path TEXT,             -- the page
	target TEXT,           -- a link they followed
	referrer TEXT,         -- the site that sent them (host only)
	country TEXT,
	region TEXT,
	city TEXT,
	timezone TEXT,
	network TEXT,          -- the internet provider or company network
	language TEXT,
	browser TEXT,
	os TEXT,
	device TEXT,           -- desktop | mobile | tablet
	screen TEXT            -- e.g. 1440x900
);
CREATE INDEX events_at ON events (at);
CREATE INDEX events_visitor ON events (visitor, at);
