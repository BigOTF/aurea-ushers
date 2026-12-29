# Auréa Ushers - Development tracker

**Current phase - 3 - Staff operations**

**Completed 3.4 - Permission matrix, activity log and notification tests**

**Landing page review** — [Desktop](previews/desktop.jpg) · [Mobile](previews/mobile.jpg). The homepage uses an automatic slideshow without visible controls and a sticky header, native scrolling and Framer Motion, scroll-stacked service cards, animated FAQ switches and three sample reviews with illustrative portraits. All 17 browser tests passed, including forward and reverse stack scrolling at 1332×588 and 375×812. [Desktop stack](previews/stack.jpg) · [Mobile stack](previews/stack-mobile.jpg). Other pages await design review.

**Design revision after 1.8** — Home and About expanded, site photography replaced, FAQ and sample testimonials added to Home. Replace sample quotes with approved client feedback before launch. All 12 browser tests passed, including width checks at 375px and 1440px.

**Agency pages** — [About](previews/about1440.jpg), [Services](previews/services1440.jpg) and [Portfolio](previews/portfolio1440.jpg) now include an interactive team guide, five service briefs and six sample event plans. All 18 browser tests passed. The site hides the document scrollbar and keeps native scrolling available.

**Next up Phase 4 discussion**

Steps 1.2 through 1.8 passed lint, type checking, production build and Playwright checks. Run npx playwright test after building with Edge installed. Set BROWSER_CHANNEL=chrome for Chrome.

Run commands from frontend with Node 24 and npm. Use npm ci for a clean install and npm run dev for local development. Run npm run lint, npm run typecheck and npm run build before committing.

## Connected forms

For a single development terminal, install dependencies in both folders and run npm run dev:all from frontend with both servers stopped. Alternatively run npm run dev from frontend and start the API using [the backend guide](../backend/README.md) in a second terminal. Next.js forwards /api/v1 to the API on port 4018. Set API_ORIGIN before building to change this destination. Form inputs stay in memory until submission, except for the scheduling fields used to check availability. Use fictional contact details for local testing. For database-backed tests, build with API_ORIGIN=http://127.0.0.1:4019 then run npm run e2e from backend. Rebuild with the normal origin for regular use.

## Design and interaction rules

See [photography sources](PHOTOGRAPHY.md) for the independent photographs used in this demo. All event stories are fictional. Replace them with approved photographs and client copy before commercial use. Use Manrope, textured black backgrounds, white surfaces and grayscale event photography. Lead with staffing services.

Use Next.js, TypeScript, Tailwind utilities and shadcn/ui. Keep CSS limited to framework imports and generated theme configuration. No handwritten selectors, CSS modules or inline style overrides.


Use Framer Motion for every calendar, select, option picker and toggle, including menus, switches and accordions. Animate opening, closing and selection changes. Keep keyboard navigation and visible focus intact. Honor reduced motion through the shared MotionConfig provider. Avoid competing CSS animations in shadcn components.

Every modal closes on an outside click, Escape or its close button. Restore focus to the trigger. Test pointer, touch and keyboard interactions, including selections in nested popovers.

## Delivery rule

Finish one numbered step at a time. Run relevant checks, record the outcome, check the item, review the staged diff and commit before starting the next step. If checks fail, fix them within that step. Keep credentials, personal data and generated output out of Git. Later phases are provisional.


## Phase 1 · Public website and booking prototype

- [x] 1.0 Establish repository, architecture and delivery rules.
- [x] 1.1 Set up Next.js App Router, strict TypeScript, Tailwind, shadcn/ui, path aliases and shared Framer Motion defaults.
- [x] 1.2 Define type, colour, spacing and photography direction. Inventory image rights and distinguish sample work from actual client work. Review a representative layout at mobile and desktop widths.
- [x] 1.3 Build shared header, keyboard-accessible mobile menu, footer, skip link and error pages. Verify navigation and focus.
- [x] 1.4 Build home with one strong event photograph, agency introduction, selected work and booking link. Check loading and image crops.
- [x] 1.5 Build About and Services with service-specific booking links. Test preselection.
- [x] 1.6 Build filterable portfolio and individual event pages. Check deep links, empty results, gallery keyboard controls and unknown events.
- [x] 1.7 Build booking steps, date validation, edit and review. Test back navigation, invalid dates, overnight events and duplicate clicks. Clearly label preview mode. Never claim a real submission or available date.
- [x] 1.8 Build FAQ, Contact and Join Our Team. Validate fields locally and identify inactive submission controls. Use verified contact details only.
- [x] 1.9 Check all routes, mobile layouts, keyboard access, contrast, reduced motion, metadata, performance and production build. Record remaining integration gaps and review before Phase 2.

## Phase 2 · Booking API and database

- [x] 2.1 Review Phase 1 and agree on pricing, capacity, holds, cancellation rules and API examples.
- [x] 2.2 Set up Express, configuration validation, error handling, request limits, logging and integration tests.
- [x] 2.3 Implement Neon support, migrations and local synthetic seed. Test constraints and concurrent reservations.
  - [x] Verify both migrations on the configured Neon development branch.
- [x] 2.4 Implement booking, contact and application endpoints with validation, duplicate protection and notification retries.
- [x] 2.5 Connect forms and verify successful requests, timeouts, retries and privacy.

## Phase 3 · Staff operations

- [x] 3.1 Integrate Neon Auth, roles and access tests before exposing staff data.
  - [x] Express token verification, database roles and permission checks.
  - [x] Staff sign-in, sign-out, access states and one-time admin setup.
  - [ ] Verify sign-in, sign-out and permissions with a hosted Neon branch.
- [x] 3.2 Build inbox, quotes, calendar, holds, staff assignments and conflict handling.
  - [x] 3.2.1 Protected operations API, database constraints and concurrency tests.
  - [x] 3.2.2 Staff workspace and browser verification.
- [x] 3.3 Add rescheduling, cancellations, recruitment review and portfolio management.
- [x] 3.4 Test permissions, audit history and notification delivery end to end with a simulated mail provider.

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

### 1.9 verification

19 Edge tests passed including axe checks, unique titles, keyboard skip links, reduced motion, responsive layouts and an initial resource budget across 14 routes. Lint, types and build passed. Set SITE_URL before deployment. Forms await API integration.

### 2.1 verification

Checked all four OpenAPI examples against required fields. Manual quotes, 20 staff, one-hour buffers and 24-hour holds confirmed.

### 2.2 verification

TypeScript compiled. Both configuration and HTTP integration tests passed. The API exposes health and OpenAPI routes.

### 2.3 verification

Local PostgreSQL passed migration replay, constraints, competing holds, buffer and expiry checks. Seed ran locally. Neon connection and hosted migration verification remain pending access.

### 2.4 verification

Four API and PostgreSQL test groups passed including concurrent submissions, expired holds and simulated delivery retries. External delivery is disabled without sender configuration.

## Source layout

Next.js routes live in src/app. Page-specific components live in features, reusable UI in components, static content in data, and shared logic in utils, providers, services, hooks and validations. Generated contract definitions live in types. Styles contains Tailwind field classes.

### 2.5 verification

Both builds, frontend lint and type checks, four backend test groups and all 19 browser tests passed. Isolated PostgreSQL recorded exactly one submission per form after a simulated lost response and retry. Availability requests contain scheduling fields only. Hosted Neon and live email verification remain pending configuration.

### Public UI review

Simplified navigation, headings, booking progress, calendar and quote review. All 19 browser tests passed, including accessibility checks on 14 routes. The production build and both focused booking tests passed again after the final review edits. Existing animation timings remain unchanged.

### Booking recovery

The time picker supports minute-level entry and closes without saving on outside click. The venue field requests an address. If availability is offline, visitors can retry or finish the draft. Final submission always requires the API. All 19 browser tests passed against isolated PostgreSQL, including a request for 20 ushers and 200 guests.

### Staff sign-in

Open /staff directly. The protected workspace redirects signed-out visitors to /staff/sign-in and has no public navigation link. Set NEON_AUTH_BASE_URL and a separate high-entropy NEON_AUTH_COOKIE_SECRET of at least 32 characters in frontend/.env.local. Keep these server-side. Generate a fresh secret for each deployment. Configure the same branch in [the API](../backend/README.md#first-administrator), restart both servers and sign in using the staff account. For first access or recovery, choose Set or reset password and use the code sent to the existing account’s work email. Enable email OTP and email delivery in Neon Auth. Only an active staff role grants workspace access. Use localhost for local development and HTTPS for deployments.

Verify the role and permissions list, sign out, then confirm an unassigned account sees restricted access. Admins and coordinators see operations. Recruiters see their permissions until the recruitment workspace is implemented.

### Neon connection verification

Both migrations replayed successfully on Neon. Verified all five application tables, the public signing keys, the configured staff login form and a 20-usher availability check through Next.js. A signed-out staff session correctly returns HTTP 401. The approved administrator ID matched Neon Auth and the active admin role was verified. Interactive hosted sign-in remains to be verified by the account owner.

### Phase 3.2 verification

The third migration is applied on Neon. Verified the hosted inbox query and HTTP 401 when signed out. Open /staff to search requests, review messages, create a manual quote, record client acceptance and reserve staff. Calendar dates are in Lagos time. Use Team to add named ushers and check shifts. A roster entry has no login rights.

After a frontend production build, run npm run test:workspace from backend to exercise a simulated coordinator session with a temporary database, isolated signing key and no outbound mail. This covers desktop quoting, holds, assignments, roster navigation, mobile calendar and removal. Six backend checks cover permissions, concurrent assignments, hold expiry and scheduling. No real client submissions were made by these tests.

### Phase 3.3 verification

The mobile test covered rescheduling, cancellation, applicant review, draft visibility and publishing to the public event page. Migration 004 imported the six existing sample plans on Neon. Start the API alongside Next.js for the portfolio, service examples and sitemap.

### Phase 3.4 verification

Admins can review /staff?view=activity. The hosted audit query passed and five migrations are applied. Seven backend tests passed, including the complete access matrix and a simulated delivery failure with idempotent retry. The isolated mobile staff flow verified cancellation reasons and superseded notices. Live provider delivery remains unverified because sender configuration is absent. The owner’s interactive hosted login is tracked separately from the automated token and role checks.
