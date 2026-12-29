ALTER TABLE ushers ADD COLUMN created_by text, ADD COLUMN created_at timestamptz;
ALTER TABLE outbox ADD COLUMN superseded_at timestamptz;
CREATE INDEX history_recent ON history(created_at DESC);
