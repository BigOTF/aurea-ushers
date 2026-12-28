# API

Phase 2 uses Express with TypeScript, Neon Postgres and versioned migrations. Drizzle runs parameterised SQL. Keep SQL available for database constraints and vector queries.

In src, routers map endpoints, middleware handles HTTP concerns, validations check inputs, services own business rules, database manages connections and migrations, config loads settings, types holds the API contract and utils contains shared helpers. Keep payment callbacks and AI tools behind the same business operations used by the staff interface.

## Running the API

Use Node 24. The API defaults to port 4018. In backend run `npm ci` and `npm run dev`. With DATABASE_URL unset, development starts persistent, loopback-only PostgreSQL in .local and applies migrations automatically. Use sample data. For optional demo data stop the API, run `npm run seed` locally and restart it.

For Neon, copy .env.example to .env and set DATABASE_URL privately. Run `npm run migrate` against the intended branch before starting the API. Production requires DATABASE_URL and uses `npm run build` then `npm start`. Configure trusted proxy addresses for your deployment before relying on per-client rate limits. Only loopback proxies are trusted by default.

Manual quotes follow review. Requests never reserve staff. Defaults are 20 ushers, 60 minutes of buffer on each side and 24-hour holds. Notifications remain queued until RESEND_API_KEY and MAIL_FROM are both set. Use a verified sender and a separate database for demos. Enabling delivery processes pending mail too.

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
