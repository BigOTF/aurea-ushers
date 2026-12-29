ALTER TABLE bookings ADD COLUMN quote_token uuid UNIQUE,
 ADD COLUMN client_reply text CHECK(client_reply IN ('accepted','declined','countered')),
 ADD COLUMN counter_kobo bigint CHECK(counter_kobo BETWEEN 1 AND 999999999999),
 ADD COLUMN client_note text, ADD COLUMN replied_at timestamptz;
UPDATE bookings SET quote_token=gen_random_uuid() WHERE status='quoted' AND starts_at>now();
