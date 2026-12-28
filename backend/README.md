# API

Planned for Phase 2. Express with TypeScript, Neon Postgres and versioned migrations. Drizzle is the proposed default. Keep SQL available for database constraints and vector queries.

Organize by business domain. Each module owns its routes, input validation, business operations, database queries and tests. Keep payment callbacks and AI tools behind the same business operations used by the staff interface.
