CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE diary_entries
  ADD COLUMN IF NOT EXISTS user_id BIGINT
  REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE collection_items
  ADD COLUMN IF NOT EXISTS user_id BIGINT
  REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE collection_items
  DROP CONSTRAINT IF EXISTS collection_items_track_id_key;

CREATE INDEX IF NOT EXISTS diary_entries_user_id_idx
  ON diary_entries(user_id);

CREATE UNIQUE INDEX IF NOT EXISTS collection_items_user_track_uidx
  ON collection_items(user_id, track_id);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'music_diary_app') THEN
    EXECUTE 'GRANT SELECT, INSERT, UPDATE ON TABLE users TO music_diary_app';
    EXECUTE 'GRANT USAGE, SELECT ON SEQUENCE users_id_seq TO music_diary_app';
  END IF;
END
$$;
