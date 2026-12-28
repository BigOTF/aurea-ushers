# Auréa Ushers

*Grace in Every Detail.*

One repository, two independently deployable applications. This is the design and delivery plan. Only checked steps are complete.

## Delivery rule

Finish one numbered step at a time. Run relevant checks, record the outcome, check the item, review the staged diff and commit before starting the next step. If checks fail, fix them within that step. Keep credentials, personal data and generated output out of Git. Pause after Phase 1 to review the experience and refine Phase 2 with the owner. Later phases are provisional.

## Architecture

    Visitor or staff → Next.js UI → Express TypeScript API → Neon Postgres
                           ↕                 ↕                    + pgvector
                    Neon Auth         email, payments, Gemini

Express owns business rules. Start with one API divided into modules. Publish a versioned OpenAPI contract and generate frontend types from it. Phase 1 uses local fixtures behind an adapter. Replace that adapter when the API is ready. Keep private credentials server-side.

Guests can request a team without an account. Staff sign in through Neon Auth. Express verifies identity and checks application roles on every protected action. Keep application tables separate from the managed auth schema.

### Core flows

- Browse services or events → preselect a service → enter local date, start time, duration, venue and staffing needs → enter contact details → review → submit once → receive a reference. A request does not reserve staff.
- Store instants in UTC and retain the event time zone, initially Africa/Lagos. Check overlapping intervals including setup and travel buffers. Two events can share a date if capacity allows. Recheck capacity inside a transaction when placing a timed hold. Prevent overlapping assignments for each usher.
- Requested → quoted → held → confirmed → completed. Allow decline, quote or hold expiry, and cancellation with a reason. Confirm after verified deposit or authorized waiver. Rescheduling checks new capacity before releasing the original reservation. Record changes and queue notifications in the same transaction.
- Keep payment state separate. Calculate amounts on the server in kobo. Verify payment reference, amount and currency. Handle duplicate callbacks once and flag late payments for review. Never confirm from a browser redirect.
- Portfolio → event detail → related service → booking. Contact and recruitment submissions have separate inboxes, permissions and retention rules. Never index private submissions for AI.
- Approved public content → chunk and embed → pgvector → retrieve relevant passages → answer with sources or offer human help. Live estimates and availability come from API tools. Route booking drafts through the same review screen. Keep forms available when AI is offline.

## Phase 1 · Public website and booking prototype

- [x] 1.0 Establish repository, architecture and delivery rules.
- [ ] 1.1 Scaffold Next.js App Router, strict TypeScript, Tailwind and shadcn/ui. Verify lint, typecheck and production build.
- [ ] 1.2 Define type, colour, spacing and photography direction. Inventory image rights and distinguish sample work from actual client work. Review a representative layout at mobile and desktop widths.
- [ ] 1.3 Build shared header, keyboard-accessible mobile menu, footer, skip link and error pages. Verify navigation and focus.
- [ ] 1.4 Build home with one strong event photograph, agency introduction, selected work and booking link. Check loading and image crops.
- [ ] 1.5 Build About and Services with service-specific booking links. Test preselection.
- [ ] 1.6 Build filterable portfolio and individual event pages. Check deep links, empty results, gallery keyboard controls and unknown events.
- [ ] 1.7 Build booking steps, date validation, edit and review. Test back navigation, invalid dates, overnight events and duplicate clicks. Clearly label preview mode. Never claim a real submission or available date.
- [ ] 1.8 Build FAQ, Contact and Join Our Team. Validate fields locally and identify inactive submission controls. Use verified contact details only.
- [ ] 1.9 Check all routes, mobile layouts, keyboard access, contrast, reduced motion, metadata, performance and production build. Record remaining integration gaps and review before Phase 2.

## Phase 2 · Booking API and database

- [ ] 2.1 Review Phase 1 and agree on pricing, capacity, holds, cancellation rules and API examples.
- [ ] 2.2 Set up Express, configuration validation, error handling, request limits, logging and integration tests.
- [ ] 2.3 Connect Neon, migrate schema and seed synthetic data. Test constraints and concurrent reservations.
- [ ] 2.4 Implement booking, contact and application endpoints with validation, duplicate protection and notification retries.
- [ ] 2.5 Connect forms and verify successful requests, timeouts, retries and privacy.

## Phase 3 · Staff operations

- [ ] 3.1 Integrate Neon Auth, roles and access tests before exposing staff data.
- [ ] 3.2 Build inbox, quotes, calendar, holds, staff assignments and conflict handling.
- [ ] 3.3 Add rescheduling, cancellations, recruitment review and portfolio management.
- [ ] 3.4 Test permissions, audit history and notification delivery end to end.

## Phase 4 · AI concierge

- [ ] 4.1 Verify Gemini free quotas and data terms. Select configurable chat and embedding models and pin vector dimensions.
- [ ] 4.2 Index approved documents with source references, updates and deletion support.
- [ ] 4.3 Add cited answers, public availability tools, booking handoff and quota fallback.
- [ ] 4.4 Evaluate retrieval, unsupported questions, prompt injection and privacy with a repeatable test set.

## Phase 5 · Payments and release

- [ ] 5.1 Integrate Paystack test payments, verified webhooks, refunds and reconciliation.
- [ ] 5.2 Test full lifecycle including duplicate events, expired holds and payment failures.
- [ ] 5.3 Verify accessibility, privacy, backups, monitoring and deployment rollback.
- [ ] 5.4 Deploy a demo with synthetic data and publish a portfolio case study after release approval.
