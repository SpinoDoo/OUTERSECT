CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  pass TEXT NOT NULL,
  created INTEGER NOT NULL
) STRICT;

-- Only a hash of each session or reset token is stored, so a copy of this table can't sign anyone in.
CREATE TABLE tokens (
  hash TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('session', 'reset', 'owner')),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
) STRICT;
CREATE INDEX tokens_user ON tokens(user_id);

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  country TEXT NOT NULL,
  note TEXT NOT NULL,
  items TEXT NOT NULL,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'accepted', 'done', 'declined')),
  created INTEGER NOT NULL
) STRICT;
CREATE INDEX orders_user ON orders(user_id);
CREATE INDEX orders_created ON orders(created);

CREATE TABLE limits (key TEXT PRIMARY KEY, n INTEGER NOT NULL, reset INTEGER NOT NULL) STRICT;
