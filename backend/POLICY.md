# Public intake v1

The OpenAPI document includes synthetic examples. All four routes accept JSON POSTs. The three writes require a new UUID Idempotency-Key per submission. Retry the identical body with the same key after a lost response. Success returns HTTP 200 and an opaque reference. No public list or lookup exposes personal details.

## Scheduling

- Manual quote after staff review. Never calculate an invented price or take payment at intake.
- Interpret date and time in Africa/Lagos. Allow 1–24 hours including overnight shifts. Check future starts on the server.
- Default capacity is 20. Block 60 minutes before and after each event. Buffered intervals are half-open, so an end exactly equal to another start is allowed.
- Requests do not consume capacity. Holds consume capacity for 24 hours unless released. Confirmed events consume capacity through the end of the buffered shift. A hold must pass a fresh capacity check under a transaction lock. Check peak simultaneous demand, not the sum of all shifts touching a long event.
- Reject insufficient capacity with 409. Availability is advisory. Quotes, protected staff actions, assignments and cancellation decisions belong to Phase 3. Cancellations require a reason and release capacity. No automatic cancellation fees or refund promises.
- Return 400 for malformed JSON, 413 for oversized bodies, 415 for incorrect media type, 422 for validation, 409 for a reused key with changed data, 429 for rate limits and 503 for transient database failures. Keep errors and operational logs free of personal details.
- Notify the sender through a retryable outbox. In local mode, leave emails queued unless delivery is explicitly configured.
