# Architecture

The Next.js application is a modular monolith. Public content, the device workspace and the connected account console have distinct routes. Rendering the static workspace shell exposes no company data. React loads a device company from IndexedDB or calls the authenticated versioned API. Production assets contain the shared, deterministic domain engine.

## Posting

A command describes the business input. A previously used operation ID returns the existing book when its canonical payload matches. A changed payload with the same ID fails. The engine computes item amounts, tax, voucher numbering, stock movements and journals. Reports derive from journals. The caller's totals never become ledger entries.

The local adapter reads, validates and writes the book, directory entry and audit information in an IndexedDB read/write transaction. Drafts have their own store. Encrypted exports contain versioned input events and posting identities. Restoration replays commands and verifies the authenticated archive before creating a company.

Connected requests check an opaque server session, an active tenant membership and the operation capability inside one PostgreSQL transaction. Posting locks the company row, recomputes the transaction and writes domain events and relational projections. Exchange acceptance locks the authorised snapshot and companies, verifies the digest, derives a purchase and updates the exchange status in that transaction. Both owners must opt in to sharing the outstanding amounts on an accepted exchange.

## Decisions and limitations

IndexedDB preserves device transaction semantics across tabs and has broad browser availability. SQLite WASM with OPFS would improve large local queries, but introduces worker, filesystem and asset compatibility requirements. IndexedDB with a book projection was selected for this first release. The projection and command list currently grow with the book. Full-size company loading and synchronous reports are release blockers at the target scale.

The API uses parameterised SQL directly through node-postgres. The private cost schema and per-operation server authorisation are the connected trust boundary. Device mode trusts the browser profile and its operator. Access tokens, database URLs and passwords never enter the PWA cache.

Connected posting requires connectivity. Durable multi-device draft synchronisation, transactional background delivery and conflict-resolution screens are pending. The current exchange inbox is a database transaction queried directly by the recipient, with no external delivery dependency.

