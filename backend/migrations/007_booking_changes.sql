ALTER TABLE bookings ADD COLUMN change_request jsonb,
 ADD COLUMN current_guests integer CHECK (current_guests>0);
ALTER TABLE bookings ALTER COLUMN quote_token SET DEFAULT gen_random_uuid();
UPDATE bookings SET quote_token=gen_random_uuid() WHERE quote_token IS NULL AND starts_at>now() AND status IN ('requested','quoted','held','confirmed');
CREATE INDEX booking_reference_prefix ON bookings ((left(replace(reference::text,'-',''),12)));
