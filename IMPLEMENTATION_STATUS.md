# Implementation status

Engineering checkpoint for 26 November 2026. Release state is **in development**. The original specification remains the product target.

| Capability | State | Evidence or release condition |
| --- | --- | --- |
| Device accounting and PWA | Implemented and tested | Real Chrome company creation, offline reload and posting, draft resumption, partial receipt, encrypted backup and restore to a fresh browser profile. |
| Double-entry foundation | Implemented and tested | Opening/manual vouchers, custom accounts, period lock, balanced posting, idempotent retries, reversals, trial balance, P&L, balance sheet and account drill-down. |
| Billing and Indian tax | Implemented for domestic INR bookkeeping, professional review pending | Exclusive/inclusive GST, ITC election, basis-point rates, HSN/SAC and GSTIN format/checksum, full unpaid sales/purchase returns. Statutory forms and official filing pending. |
| Payment allocation | Implemented and tested | Partial and multi-invoice allocation, advance balances and control accounts. Applying previously unallocated advances to later invoices needs a workflow. |
| Connected access | Implemented against the provider contract, external configuration pending | Opaque sessions, company membership, bookkeeper/reviewer expiry and revocation, runtime grants. Local PostgreSQL engine integration uses PGlite; Auth tests substitute the identity provider. |
| COST Connect | Implemented and service-tested for domestic sales invoices | Receiver allowlist, hashed snapshots, accept/reject, idempotent purchase posting, reversal notification and opt-in bilateral outstanding comparison. Attachments, multiple document types, counterparty verification and private share links pending. |
| Accountant workspace | Implemented for a bounded reviewer role | Dedicated client list, authorised books, reviews/notes, expiry and immediate server-side revocation. Credential verification, custom grants, client workpapers and approvals pending. |
| Inventory and production | Implemented for single-warehouse material flow | SKUs, receipt/issue, moving weighted-average valuation, COGS, immutable single-level recipes, material consumption, finished stock and correction controls. Advanced planning/operations pending. |
| Banking and CSV migration | Implemented and tested for specified formats | Mapped opening-journal and bank-statement CSVs, quoted fields, validation preview, atomic batch, duplicate detection, one-to-one matching/unmatching and trial balance CSV. A pinned Free GST Billing v1.10.86 fixture validates migration of unpaid domestic service invoices with exact tax and gross reconciliation. Remaining upstream data, Tally and other third-party formats are pending. |
| Audit and ownership | Implemented for accounting history | Actor, time, immutable commands, journal controls, administrative activity and exports. Device audit identifies the device profile. Independent checkpoints, statutory retention and privileged operator audits need work. |
| Browser design | Implemented with scoped verification | Original responsive shell, light/dark, native dialogs, keyboard entry, report detail and printable invoice. Seven textual design references were available. See TESTING.md for the checked screens. |
| Commercial and operations | Incomplete | CI, Docker/Compose and Vercel instructions exist. Live infrastructure, disaster recovery, data protection policies, support route, metering, entitlements and operator console require completion. |

## Remaining release blockers

- Enterprise-scale interactive loading and posting. The SQL register uses pagination but opening a company still fetches its full accounting projection. The million-line benchmark covers selected SQL reads. Concurrent full-application testing and incremental balance/report storage are needed.
- Professional accounting, GST and statutory edit-log validation. Implement effective-dated official rates, partial credit/debit notes and refunds, complex place of supply, export/SEZ/RCM, returns/ITC matching, e-invoicing, e-way bills and TDS/TCS.
- Live Auth/provider and deployment verification. Add recovery, MFA, step-up authority, granular module permissions, RLS defence in depth, session management, abuse protection, audit checkpoints and independent security review.
- Implement connected offline drafts/outbox, retries, version conflict handling and migration between device and hosted books. Device mode is offline-capable. Connected writes require connectivity.
- Implement native-file migration, contact and item import formats, multi-currency, multi-registration, branches, order-to-delivery procurement, payroll, fixed asset schedules, CRM, projects, POS, workflow/report builders, CA practice workflows and commercial administration.
- Complete mobile-device/browser testing including Safari and installed iOS, printing across long documents, assistive-technology review, large-data recovery and production restore drills. Obtain the original design images for comparison.
- See FEATURE_MATRIX.md for upstream feature-specific decisions, including postponed invoice designer, local pairing and tax reporting workflows.

The current release provides several complete vertical workflows. It is unsuitable for a claim of full upstream parity, statutory compliance or commercial launch readiness.

