ALTER TABLE bookings ADD COLUMN quote_kobo bigint CHECK (quote_kobo BETWEEN 1 AND 999999999999),
  ADD COLUMN quote_note text, ADD COLUMN quoted_at timestamptz,
  ADD COLUMN accepted_at timestamptz;
ALTER TABLE history ADD COLUMN actor text;
ALTER TABLE submissions ADD COLUMN reviewed_at timestamptz;
CREATE TABLE ushers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 100)
);
CREATE UNIQUE INDEX usher_name ON ushers (lower(name));
CREATE TABLE assignments (
  reference uuid NOT NULL REFERENCES bookings ON DELETE CASCADE,
  usher_id uuid NOT NULL REFERENCES ushers,
  assigned_by text NOT NULL,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(reference,usher_id)
);
CREATE INDEX assignments_by_usher ON assignments(usher_id);
ALTER TABLE ushers ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
