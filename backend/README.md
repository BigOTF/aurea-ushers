# API

Phase 2 uses Express with TypeScript, Neon Postgres and versioned migrations. Drizzle runs parameterised SQL. Keep SQL available for database constraints and vector queries.

In src, routers map endpoints, middleware handles HTTP concerns, validations check inputs, services own business rules, database manages connections and migrations, config loads settings, types holds the API contract and utils contains shared helpers. Keep payment callbacks and AI tools behind the same business operations used by the staff interface.

## Running the API

Use Node 24. The API defaults to port 4018. In backend run `npm ci` and `npm run dev`. With DATABASE_URL unset, development starts persistent, loopback-only PostgreSQL in .local and applies migrations automatically. Use sample data. For optional demo data stop the API, run `npm run seed` locally and restart it.

For Neon, copy .env.example to .env and set DATABASE_URL privately. Run `npm run migrate` against the intended branch before starting the API. Production requires DATABASE_URL and uses `npm run build` then `npm start`. Configure trusted proxy addresses for your deployment before relying on per-client rate limits. Only loopback proxies are trusted by default.

Manual quotes follow review. Requests never reserve staff. Defaults are 20 ushers, 60 minutes of buffer on each side and 24-hour holds. Notifications remain queued until Nodemailer SMTP settings are configured. Use a verified sender and a separate database for demos. Enabling delivery processes pending mail too.

Run `npm test` for API and database checks. After building the frontend with API_ORIGIN=http://127.0.0.1:4019 for testing, run `npm run e2e` here. This starts a temporary database on port 55435 and runs Edge against the production frontend on port 3217. No mail worker runs during tests. Regenerate both contract files with `npm run types` after editing openapi.json.

## Target architecture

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

## Phase 3.1 staff access

GET /api/v1/staff/session accepts a Neon Auth bearer JWT. Set NEON_AUTH_JWKS_URL for the same Neon Auth branch as the frontend. By default, issuer and audience are the HTTPS origin of that URL. Blank overrides are ignored. The API checks the signature and required claims before looking up staff_access by exact issuer and subject. See [Neon authentication flow](https://neon.com/docs/auth/authentication-flow). No default administrator is created.

Apply migration 002 with the application table owner. The server must be able to read staff_access under its row security policy. No client role is granted access. Provision approved identities in the database using their verified subject and issuer. Disable access by setting active to false. An admin has all permissions, a coordinator has bookings and contacts, and a recruiter has recruitment only. These initial roles are provisional.

The session response contains only the role and permissions. Missing or invalid sessions return 401, inactive or unassigned staff return 403 and missing provider configuration returns 503 for bearer requests. Public bookings stay available independently. Staff sign-in and the operations UI remain pending.

### First administrator

Use the same development branch for PostgreSQL and Neon Auth. Enable email/password login and provision the intended staff account in the Neon console. Set DATABASE_URL and NEON_AUTH_JWKS_URL in backend/.env. Only override NEON_AUTH_ISSUER or NEON_AUTH_AUDIENCE for custom claims. FIRST_ADMIN_USER_ID must be the approved account's ID, not an email. The setup command checks the user ID against neon_auth.user on the configured branch. The API never promotes users at sign-in.

From backend, run npm run migrate followed by npm run staff:init once. Remove FIRST_ADMIN_USER_ID afterwards. The command requires a database connection string and refuses to modify a nonempty staff_access table. Keep both commands out of automated startup. Start or restart the API after configuration changes.

## Phase 3.2 operations

GET /api/v1/staff/operations returns booking and contact requests, roster, buffer and hold duration for staff with both bookings and contacts permissions. Applications are excluded. POST to the same endpoint takes a strict action from src/validations/operations.ts. Every request rechecks identity and role.

Quotes are in integer kobo. Record client acceptance at the quoted amount before placing a hold. Holds end at the earlier of the configured deadline or event start. Only a live hold or confirmed future event can receive assignments. The shared scheduling lock serialises checks for overlapping assignments and team size. Expired holds no longer block shifts. Roster names must be distinct. Adding an usher creates no login. Quote and hold notices use the existing notification queue. No payment or confirmation occurs at this step.

### Staff management

Migration 004 imports the six existing public plans. GET /api/v1/portfolio lists published plans only. Staff portfolio edits require the portfolio permission. A version check protects edits and URLs stay stable. Unpublishing retains the plan for later editing. Images come from the existing curated set. Recruitment reviewers can see applications and record internal decisions. Acceptance grants no login or roster entry.

Booking changes use the current status and revision. Moving preserves duration, quote, team and the original hold deadline (capped by the new start). The transaction checks capacity and individual assignments before updating. Cancellation releases the team and requires an internal reason. Neither operation processes payments. The original intake payload is preserved for retry safety.

### Phase 3.4 verification

GET /api/v1/staff/activity requires the access permission. It returns the latest 200 workflow events with actor IDs, references, timestamps and queue status. Email status Sent means the provider accepted the request. It does not prove delivery to an inbox. Cancellation and later date changes supersede older pending notices when applicable. A message already in flight cannot be recalled.

Run npm test for the permission matrix and an end-to-end test through Express, temporary PostgreSQL, the outbox and a simulated Nodemailer transport. Run npm run test:workspace after building frontend for the mobile activity log and administration workflows. No test requires hosted accounts or real mail delivery. For a live delivery check, use a separate test branch, verified sender and approved recipients. Check the queue before enabling the worker.

### Delivery
Set SMTP_HOST, SMTP_USER, SMTP_PASS and MAIL_FROM together for owner and customer emails. Use a sender approved by your SMTP provider. SMTP_PORT defaults to 2525 for Render Free. STARTTLS is mandatory except on port 465, which uses implicit TLS. Retries reuse the message ID, but SMTP does not guarantee deduplication. Set OWNER_EMAIL for independent new submission alerts and STAFF_URL to the HTTPS dashboard URL. Configure a monitored reply address. Existing queued customer messages may be sent when delivery starts. The activity log shows provider acceptance, retries and failures. Quote notes can contain the fee breakdown. No browser push subscription is required.
