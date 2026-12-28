CREATE TABLE submissions (
  reference uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_key uuid NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind IN ('bookings','contacts','applications')),
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX submissions_inbox ON submissions(kind, created_at DESC);
CREATE TABLE bookings (
  reference uuid PRIMARY KEY REFERENCES submissions ON DELETE CASCADE,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  zone text NOT NULL DEFAULT 'Africa/Lagos',
  ushers integer NOT NULL CHECK (ushers > 0),
  status text NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','quoted','held','confirmed','completed','cancelled','declined','expired')),
  hold_until timestamptz,
  reason text,
  CHECK (ends_at > starts_at AND ends_at <= starts_at + interval '24 hours'),
  CHECK (status <> 'held' OR hold_until IS NOT NULL),
  CHECK (status NOT IN ('cancelled','declined') OR length(trim(coalesce(reason,'')))>0)
);
CREATE INDEX booking_window ON bookings (starts_at,ends_at) WHERE status IN ('held','confirmed');
CREATE TABLE history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference uuid NOT NULL REFERENCES submissions ON DELETE CASCADE,
  action text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE outbox (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference uuid NOT NULL REFERENCES submissions ON DELETE CASCADE,
  action text NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  next_attempt timestamptz NOT NULL DEFAULT now(),
  delivered_at timestamptz,
  UNIQUE(reference,action)
);
CREATE INDEX pending_email ON outbox(next_attempt) WHERE delivered_at IS NULL;
