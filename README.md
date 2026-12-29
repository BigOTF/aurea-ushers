# Auréa Ushers

[Live website](https://aurea-ushers.vercel.app/) | [Booking workflow](backend/src/routers/quotes.ts)

Auréa Ushers is an event staffing and booking platform for a Lagos agency. Clients can browse past events, request a quote, negotiate pricing and propose schedule changes.

## From enquiry to event

- **Clients** share event details and review the agency’s quote.
- **Staff** manage bookings, assign ushers, review applications and update the gallery.
- **The API** validates change requests, records booking history and queues email notifications.

The frontend uses Next.js, TypeScript, Tailwind CSS and Framer Motion. The backend uses Express.js, Neon PostgreSQL, Neon Auth and Nodemailer.

See the [development tracker](frontend/README.md) and [backend architecture](backend/README.md) for implementation details.

## Project phases

- Phase 1 · Public website and booking prototype **(complete)**
- Phase 2 · Booking API and database **(complete)**
- Phase 3 · Staff operations **(implemented · live checks pending)**
- Phase 4 · AI concierge
- Phase 5 · Payments and release
