CREATE TABLE guestbook (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  client_key TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX guestbook_created ON guestbook(created_at);
--> statement-breakpoint
CREATE INDEX guestbook_throttle ON guestbook(client_key, created_at);
