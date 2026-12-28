# API

Phase 2 uses Express with TypeScript, Neon Postgres and versioned migrations. Drizzle runs parameterised SQL. Keep SQL available for database constraints and vector queries.

In src, routers map endpoints, middleware handles HTTP concerns, validations check inputs, services own business rules, database manages connections and migrations, config loads settings, types holds the API contract and utils contains shared helpers. Keep payment callbacks and AI tools behind the same business operations used by the staff interface.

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
