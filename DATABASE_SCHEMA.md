# Database schema

| Relation | Key and purpose |
| --- | --- |
| companies | UUID, registration state, name, revision and server-built book projection |
| sessions | SHA-256 digest of a 256-bit random cookie, provider user UUID, expiry |
| memberships | Company and user composite key, role, optional expiry |
| events | Company and revision primary key, unique operation within company, actor and timestamp |
| accounts | Company and chart code, label and account group |
| journals, journal_lines | Company-scoped event, posting date, reversal link and numbered debit/credit lines |
| invoices, allocations | Company-scoped document number, snapshot and payment-to-invoice amounts |
| items, recipes, recipe_materials, stock_movements | Company-scoped SKUs, immutable recipe revisions and signed quantity/value ledger |
| bank_rows, bank_matches | Company-scoped external references, statement amounts and a unique matched journal |
| partners, exchanges, balance_consents | Buyer authorisation, immutable source snapshot, digest, decision and per-company disclosure consent |
| actions, usage_windows | Actor-labelled administrative events and authenticated request counters |
| migrations | Script name and source checksum |

Apply the numbered SQL files with npm run migrate as the schema owner. Setup then grants a separate application role the operations in database/runtime-grants.sql. Deferred triggers verify balanced journals at commit. Unique composite relationships prevent references to another tenant's accounts, journals or invoices. A runtime operator who owns these tables could bypass grants. Provision a separate migration owner.

The company projection accelerates reconstructing the interactive book. It duplicates normalised accounting facts. Tax lines and command-specific inputs are immutable JSON snapshots. Pending work includes incremental reports, archival, segmented or paginated reads and a production-sized migration drill.

