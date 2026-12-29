-- Preserve editorial history independently of deleted plans.
ALTER TABLE editorial_history DROP CONSTRAINT editorial_history_entry_fkey;
CREATE TABLE portfolio_media (
 id uuid PRIMARY KEY,
 plan_id text REFERENCES portfolio(id) ON DELETE CASCADE,
 uploader text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 mime text NOT NULL CHECK(mime IN ('image/jpeg','image/png','image/webp','video/mp4','video/webm')),
 total integer NOT NULL CHECK(total BETWEEN 1 AND 25165824),
 bytes bytea NOT NULL CHECK(octet_length(bytes)<=total)
);
CREATE INDEX plan_media ON portfolio_media(plan_id);
ALTER TABLE portfolio_media ENABLE ROW LEVEL SECURITY;