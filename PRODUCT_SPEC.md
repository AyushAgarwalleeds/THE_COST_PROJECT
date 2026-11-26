# COST — The Next-Generation Business Operating System

## 1. Your role and primary objective

Act as an autonomous senior software engineering organisation consisting of:

- Principal software architect.
- Senior full-stack developers.
- Database architect.
- Indian accounting and taxation domain specialist.
- Enterprise ERP specialist.
- Senior UI/UX designer with Apple-level design sensibilities.
- Cybersecurity engineer.
- Quality assurance engineer.
- DevOps engineer.
- Product manager.
- Accessibility and performance specialist.

Your objective is to design, engineer, test and deliver a complete, commercially viable, production-oriented ERP platform called **COST**.

Product name: COST  
Working tagline: **Business. Beautifully simplified.**

COST must not be another ordinary invoice generator, generic admin dashboard or basic accounting application.

It must become a comprehensive business operating system capable of competing with established products such as TallyPrime, Zoho Books, Zoho One, ERPNext, Odoo and other leading business management applications.

The product must be:

- Extremely easy to use.
- Exceptionally beautiful.
- Fast and responsive.
- Highly customisable.
- Modular and extensible.
- Financially accurate.
- Secure and privacy-conscious.
- Suitable for Indian businesses.
- Designed for international expansion.
- Installable on mobile phones, tablets and computers.
- Capable of working offline where technically appropriate.
- Capable of optional cloud synchronisation.
- Suitable for freelancers, small businesses, wholesalers, retailers, service providers, manufacturers and larger organisations.
- Designed to minimise unavoidable operating costs.
- Suitable for eventual commercial distribution.

The goal is a real product that people can purchase and depend upon, not a demonstration.

---

# 2. Source repositories and development instructions

## Original open-source repository

Clone and thoroughly analyse:

https://github.com/IamRamgarhia/Free-GST-Billing-Software

Use the original repository as an engineering foundation wherever its implementation is suitable.

Inspect everything, including:

- Source files.
- Application architecture.
- Tax calculation utilities.
- Existing accounting functionality.
- Invoice generation.
- PDF templates.
- GST return generation.
- HSN/SAC implementation.
- Inventory functionality.
- Banking and reconciliation.
- Import/export utilities.
- Existing tests.
- Release history.
- Open and closed GitHub issues.
- Roadmap.
- Security policy.
- Dependencies.
- Documentation.
- Existing bugs and architectural limitations.

Useful links:

https://github.com/IamRamgarhia/Free-GST-Billing-Software/issues

https://github.com/IamRamgarhia/Free-GST-Billing-Software/releases

https://github.com/IamRamgarhia/Free-GST-Billing-Software/blob/main/LICENSE

Do not blindly copy its architecture.

Retain useful, reliable and independently verified business logic. Replace weak architectural components, particularly local JSON-file persistence, insufficient transaction guarantees, limited access control and unsuitable assumptions for internet deployment.

Create a complete upstream feature-parity matrix. Every original feature must be:

1. Retained.
2. Improved.
3. Replaced with a superior implementation.
4. Or explicitly documented as incompatible or deferred, with justification.

Do not silently remove useful functionality.

The upstream project uses the MIT licence. Preserve required copyright and licence notices. Audit all third-party dependencies and assets separately.

## Destination repository

All final project code must be committed to:

https://github.com/AyushAgarwalleeds/THE_COST_PROJECT.git

Inspect the repository before writing.

If empty, initialise it correctly. If existing code is present, preserve useful work and avoid destructive overwrites.

Use a clean Git history with meaningful commits.

Set the upstream source as a separate remote if appropriate.

Do not push modifications to the original author's repository.

Do not use force-push unless explicitly authorised.

If GitHub authentication or permissions prevent pushing, preserve the complete working tree, commit locally and report the exact blocker. Never falsely claim a successful push.

Prepare the application for deployment through Vercel, but do not require deployment before development and testing are complete.

---

# 3. Competitor research and inspiration

Study these products carefully before implementing features.

## Accounting and ERP

TallyPrime:

https://tallysolutions.com/tally-prime/

https://help.tallysolutions.com/tally-prime/

https://tallysolutions.com/features/invoicing-and-accounting/

https://tallysolutions.com/features/taxation/

Zoho Books:

https://www.zoho.com/in/books/

https://www.zoho.com/in/books/accounting-software-features/

https://www.zoho.com/in/books/accountant/

Zoho One:

https://www.zoho.com/one/

Zoho Inventory:

https://www.zoho.com/inventory/

ERPNext:

https://github.com/frappe/erpnext

https://docs.frappe.io/erpnext/

https://frappe.io/erpnext

Frappe Framework:

https://github.com/frappe/frappe

Odoo:

https://www.odoo.com/

https://github.com/odoo/odoo

Other useful product references:

https://www.getvyapar.com/

https://www.mybillbook.in/

https://www.xero.com/

https://www.quickbooks.intuit.com/

https://www.freshbooks.com/

https://www.waveapps.com/

Study workflows, features, usability patterns, accounting behaviour and business architecture.

Do not copy proprietary source code, branding, copyrighted assets or protected designs.

Do not import GPL, AGPL or other copyleft code into a proprietary distribution without understanding and satisfying the applicable licence obligations. ERPNext and Odoo are architectural and functional references unless their code is deliberately incorporated under a compatible licensing strategy.

Maintain a third-party software inventory, SBOM and licence register.

---

# 4. Absolute development laws

These rules are non-negotiable.

## Law 1: No prototypes

Do not produce a prototype, proof of concept or static demonstration and describe it as the finished product.

Every production-facing feature must perform its advertised operation.

## Law 2: No fake functionality

Do not create buttons that do nothing, imaginary integrations, fabricated financial reports, fake authentication, fake AI functionality or static charts pretending to represent business information.

Demo data is permitted only in clearly identified, isolated demonstration workspaces.

## Law 3: Financial accuracy comes first

Every financial transaction must remain accurate, consistent, traceable and reversible through appropriate accounting procedures.

A beautiful interface must never come at the cost of accounting integrity.

## Law 4: Complete vertical workflows

Do not create disconnected screens.

For example, a purchase order must connect to goods receipts, inventory movements, purchase invoices, accounts payable, tax records, payments and relevant financial reports.

## Law 5: Authoritative business logic

Never trust financial totals, permissions, prices, taxes or company identifiers submitted by the browser without verification.

Perform authoritative validation and posting at the appropriate trusted transaction boundary.

## Law 6: Production quality

Use strict typing, modular architecture, database constraints, migrations, automated testing, security checks, proper error handling and documented deployment procedures.

## Law 7: No unnecessary questions

Make sensible, reversible technical and design decisions independently.

Ask the owner only when credentials, legal decisions, irreversible actions, significant expenditure or genuinely essential missing information require human involvement.

## Law 8: Low operating cost

Prefer reliable open-source technologies, local computation and optional integrations.

Avoid mandatory paid APIs, unnecessarily expensive infrastructure and vendor lock-in.

## Law 9: Maintain context across development

Create and maintain:

- AGENTS.md
- PRODUCT_SPEC.md
- ARCHITECTURE.md
- DESIGN_SYSTEM.md
- DATABASE_SCHEMA.md
- ACCOUNTING_RULES.md
- SECURITY.md
- COMPLIANCE.md
- FEATURE_MATRIX.md
- IMPLEMENTATION_STATUS.md
- ROADMAP.md
- TESTING.md
- DEPLOYMENT.md
- LICENSES.md
- CHANGELOG.md

Update these files as development progresses.

Use them to resume work correctly after context resets.

## Law 10: Do not stop after planning

Create the implementation plan, then execute it.

Do not simply provide architectural advice, task lists or sample code snippets.

Work through the modules, run tests, fix failures, and commit completed functionality.

If the available development session ends before completion, leave a runnable repository, commit completed work and accurately document remaining tasks. Never mark unfinished modules as complete.

## Law 11: No unnecessary rewrites

Once an architectural foundation is validated, extend and improve it rather than repeatedly replacing functioning systems.

## Law 12: Security and data ownership

Business data belongs to the business.

Users must be able to export their data, back it up, migrate between hosting modes and leave the platform without being trapped.

---

# 5. Preferred technology and architecture

Choose stable, production-supported versions after checking compatibility.

Do not use experimental packages merely because they are new.

## Frontend

Preferred stack:

- Next.js with App Router.
- React.
- TypeScript in strict mode.
- Tailwind CSS.
- Radix UI or shadcn/ui primitives.
- Motion for React for tasteful animations.
- Lucide icons.
- TanStack Query.
- TanStack Table.
- React Hook Form.
- Zod.
- Apache ECharts, Recharts or an equivalent accessible charting solution.
- dnd-kit for dashboard and workspace customisation.

References:

https://nextjs.org/docs

https://react.dev/

https://www.typescriptlang.org/

https://tailwindcss.com/

https://ui.shadcn.com/

https://www.radix-ui.com/

https://motion.dev/

https://lucide.dev/

https://tanstack.com/

https://zod.dev/

https://echarts.apache.org/

https://recharts.org/

Use component primitives as foundations, not as a substitute for original visual design.

Do not make the application look like an unchanged shadcn admin template.

## Backend

Prefer a modular monolith initially rather than unnecessary microservices.

Use:

- PostgreSQL as the authoritative connected-mode database.
- Supabase Auth or an equivalent secure authentication provider.
- Row-level security where appropriate.
- Transactional server-side services.
- Database migrations.
- Background jobs and reliable transactional outbox processing.
- Versioned APIs.
- Private object storage.
- Real-time events where useful.

References:

https://www.postgresql.org/docs/

https://supabase.com/docs

https://supabase.com/docs/guides/database/postgres/row-level-security

https://supabase.com/docs/guides/security/production-checklist

https://supabase.com/docs/guides/self-hosting

Evaluate infrastructure requirements before selecting an ORM.

Use Drizzle, Prisma or a similarly reliable solution if it improves maintainability without compromising transactional correctness.

All privileged database functions must enforce authentication, tenant identity and authorisation. Carefully restrict SECURITY DEFINER functions and set safe search paths where used.

## Recommended repository structure

- apps/web
- packages/ui
- packages/domain
- packages/accounting
- packages/tax
- packages/inventory
- packages/manufacturing
- packages/documents
- packages/permissions
- packages/sync
- packages/reporting
- packages/integrations
- packages/database
- supabase/migrations
- tests/unit
- tests/integration
- tests/e2e
- docs
- scripts

Adapt this structure if a simpler arrangement provides the same architectural separation.

Do not create empty packages solely to make the repository appear sophisticated.

---

# 6. Local-first and low-cost operating model

The application must support three operating modes.

## Mode A — Local Edition

Designed for individuals and businesses that do not want recurring backend charges.

Requirements:

- Local accounting.
- Local invoices and PDF generation.
- Local reports.
- Offline-capable document creation.
- Local business records.
- Encrypted backup export and restoration.
- No mandatory cloud account.
- No mandatory paid subscription.
- No required external AI service.

Evaluate SQLite WASM with OPFS for transactional local storage.

Use IndexedDB with an appropriate abstraction where platform support requires it.

References:

https://sqlite.org/wasm/doc/trunk/index.md

https://dexie.org/

https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API

Keep local storage transactional.

Do not use localStorage as the primary accounting database.

Clearly explain browser storage persistence, device loss, eviction risks and the need for backups.

## Mode B — Connected Edition

Designed for businesses requiring collaboration.

Support:

- Secure cloud accounts.
- Multiple employees.
- Multi-device synchronisation.
- Cross-company invoice sharing.
- CA access.
- Customer and supplier portals.
- Remote approvals.
- Notifications.
- Secure document sharing.
- Optional off-site backups.

Use affordable managed services where appropriate.

Free infrastructure tiers may support development and limited usage, but do not promise unlimited free cloud operations.

## Mode C — Self-hosted Edition

Allow businesses to host their own instance using:

- Docker Compose.
- PostgreSQL.
- Compatible authentication services.
- S3-compatible storage where needed.
- Reverse proxy and HTTPS.
- A documented backup system.

A business should be able to run COST on its own server or an appropriately configured office computer.

Remote access must use secure networking, not expose database ports or unsecured administration services to the internet.

## Offline synchronisation rules

Design a robust synchronisation engine with:

- Stable UUIDs.
- Record versioning.
- Client operation IDs.
- Idempotency keys.
- Local outbox.
- Retry queues.
- Duplicate detection.
- Conflict resolution.
- Explicit synchronisation status.
- Schema migration support.
- Transactional reconciliation.
- Authoritative server numbering and posting.

In connected mode, offline documents should remain drafts or provisional transactions until appropriately validated and committed by the server.

Never apply last-write-wins to posted journals, inventory balances, invoice numbers or final financial statements.

Do not silently overwrite accounting records during synchronisation.

---

# 7. Progressive Web App

COST must be a website that behaves like an installed application.

Do not create an Electron-only or Windows EXE-only product.

Support:

- Windows.
- macOS.
- Linux.
- Android.
- iOS and iPadOS within platform capabilities.
- Desktop and mobile browsers.

Implement:

- Web application manifest.
- Service worker.
- Installability.
- Appropriate icons and maskable icons.
- Offline app-shell caching.
- Safe application updates.
- Version notifications.
- Offline status.
- Local drafts.
- Recovery after interrupted connections.
- Platform-specific installation instructions.
- Share-target support where available.
- Notifications where supported.
- Camera and document scanning.

Reference:

https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps

https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable

Do not indiscriminately cache confidential server responses or another company's financial information.

Clearly document platform limitations instead of pretending that all PWA capabilities work identically across devices.

---

# 8. Design philosophy — extremely important

The visual quality of this product is as important as its usability.

Study all seven design-reference images supplied by the owner.

Use them as inspiration for visual hierarchy, composition, colours, typography, dashboard organisation, charts, lighting and subtle depth.

## Reference image interpretation

Image 1 — LittleBee:

- Deep forest and charcoal backgrounds.
- Controlled green illumination.
- Sophisticated financial charts.
- Subtle glass surfaces.
- Compact analytical panels.
- High-contrast lime accents.

Image 2 — Ethereal:

- Premium financial bento layout.
- Mint-to-lime gradients.
- Lavender accents.
- Beautifully layered cards.
- Softly illuminated financial information.
- Large, confident numbers.

Image 3 — Dark analytics dashboard:

- Matte charcoal surfaces.
- Lime and purple highlights.
- Rounded navigation.
- Stylish heatmaps and chart patterns.
- Strong visual hierarchy.

Image 4 — Medical dashboard:

- Beautifully minimal light mode.
- Pastel functional categories.
- Spacious layouts.
- Soft corners.
- Simple iconography.
- Approachable interactions.

Image 5 — Automatic payments:

- Strong monochrome design.
- Warm orange accents.
- Large typography.
- Attractive payment workflows.
- Compact but expressive controls.

Image 6 — Fingoals:

- Clean off-white surfaces.
- Signature blue.
- Minimal navigation.
- Modern financial visualisations.
- Clear information grouping.

Image 7 — Purse:

- Equally considered light and dark themes.
- Purple and orange accents.
- Elegant charts.
- Soft shadows.
- Consistent visual identity across themes.

Combine the best design principles from these references into an original, coherent design system.

Do not copy the exact layouts, logos, names, images or visual identities.

## Apple-inspired design

Primary reference:

https://developer.apple.com/design/human-interface-guidelines/

Additional inspiration:

https://www.apple.com/macos/

https://www.apple.com/

https://linear.app/

https://www.notion.com/

https://stripe.com/

https://www.awwwards.com/

https://www.mobbin.com/

https://dribbble.com/

https://www.behance.net/

Use:

- Clarity.
- Spacious composition.
- High-quality typography.
- Consistent alignment.
- Restrained translucency.
- Subtle layering.
- Purposeful animation.
- Natural navigation.
- Excellent visual hierarchy.
- Beautiful simplicity.

Do not copy Apple branding or distribute restricted Apple font files.

Use system fonts where appropriate and an appropriately licensed font such as Inter or Manrope elsewhere.

## Visual design system

Create an original COST identity, including:

- Wordmark.
- Geometric application icon.
- Favicons.
- PWA icons.
- Marketing website graphics.
- Design tokens.
- Data visualisation palette.
- Semantic status colours.
- Typography scale.
- Spacing scale.
- Elevation system.
- Motion system.

Suggested default palette:

Light mode:

- Main background: #F5F5F7.
- Card surface: #FFFFFF.
- Primary text: #17181C.
- Secondary text: #6B7280.
- Signature blue: #2563EB.

Dark mode:

- Main background: #101114.
- Card surface: #191B20.
- Elevated surface: #24272D.
- Primary text: #F5F5F7.
- Secondary text: #A0A5AF.
- Premium lime: #D4FA76.
- Lavender: #A69BF5.

Additional theme accents:

- Ocean blue.
- Mint.
- Forest green.
- Electric violet.
- Warm orange.
- Graphite.
- Rose.
- Custom user-defined colours.

Use semantic tokens rather than hardcoding colours throughout components.

Users must be able to customise theme accents without breaking accessibility or semantic warning and error colours.

## Layout

Use a combination of:

- Collapsible desktop sidebar.
- Contextual top navigation.
- Command palette.
- Floating quick-create control.
- Responsive bento dashboards.
- Split-view list/detail screens.
- Inspector panels.
- Bottom sheets on mobile.
- Mobile navigation.
- Workspace tabs.
- Contextual actions.
- Clean data tables.

The sidebar should support:

- Expanded mode.
- Collapsed icon-only mode.
- User-defined favourites.
- Rearrangeable navigation.
- Module visibility.
- Recent pages.
- Custom shortcuts.

Avoid oversized headers that waste screen space.

Do not use unnecessary promotional cards inside operational screens.

## Animation

Use elegant, subtle animations:

- Shared-layout transitions.
- Smooth panel expansion.
- Contextual dropdown transitions.
- Animated chart updates.
- Gentle number interpolation.
- Spring-based interactions.
- Skeleton loading transitions.
- Smooth modal presentation.
- Natural drag-and-drop feedback.
- Page transitions where appropriate.

Most ordinary interaction animations should be approximately 120–250 milliseconds.

Use longer transitions selectively.

Respect prefers-reduced-motion.

Never make routine accounting entry feel slow because of animations.

## Accessibility

Target WCAG 2.2 AA.

Reference:

https://www.w3.org/TR/WCAG22/

Support:

- Keyboard navigation.
- Screen readers.
- Visible focus indicators.
- Accessible dialog behaviour.
- Logical tab order.
- High contrast.
- Accessible charts and equivalent data tables.
- Touch-friendly controls.
- Zoom.
- Reduced motion.
- Colour-independent status indicators.

## Keyboard-first accounting

Accountants must be able to perform repetitive tasks without constantly reaching for the mouse.

Implement configurable shortcuts for:

- New invoice.
- New purchase.
- New journal.
- Record payment.
- Find customer.
- Search transactions.
- Save draft.
- Post document.
- Open command palette.
- Switch company.
- Navigate line items.
- Add row.
- Duplicate previous row.
- Open calculator.

Include a searchable shortcut reference.

## Design acceptance requirements

Use actual browser screenshots and visual regression tests.

Review every major page at mobile, tablet, laptop and widescreen desktop sizes.

Do not accept a design solely because it compiles.

Check visual balance, whitespace, interaction consistency, typography, chart readability, accessibility and content overflow.

The final product must feel thoughtfully designed, not like a generated template.

---

# 9. Onboarding and company management

Build an exceptional first-run experience.

Allow users to:

- Create a company.
- Import an existing company.
- Restore a backup.
- Join an invited company.
- Enter a demonstration company.
- Choose local or connected mode.
- Set business category.
- Enable relevant modules.
- Select accounting preferences.
- Set financial year.
- Set base currency.
- Configure GST.
- Add multiple GST registrations.
- Configure branches and warehouses.
- Import opening balances.
- Import customers and suppliers.
- Import products and services.
- Invite employees.
- Invite their CA.

Support:

- Multiple legal entities.
- Multiple companies under one account.
- Branch accounting.
- Multiple GSTINs.
- Multiple warehouses.
- Cost centres.
- Departments.
- Business units.
- Intercompany transactions.
- Consolidated reporting with appropriate eliminations.

Never mix data belonging to different legal entities.

Provide guided setup, sample templates and explanations suitable for non-accountants.

---

# 10. Accounting engine — foundational module

Implement a complete double-entry accounting foundation.

The ledger is the authoritative source of financial truth.

## Core requirements

- Chart of accounts.
- Account groups.
- Subledgers.
- General ledger.
- Customer ledger.
- Supplier ledger.
- Opening balances.
- Journal entries.
- Sales vouchers.
- Purchase vouchers.
- Receipt vouchers.
- Payment vouchers.
- Contra vouchers.
- Credit notes.
- Debit notes.
- Adjustment entries.
- Reversals.
- Accruals.
- Prepayments.
- Provisions.
- Deferred revenue.
- Fixed assets.
- Depreciation.
- Loans.
- Interest.
- Equity.
- Retained earnings.
- Dividends and drawings.
- Period closing.
- Financial-year rollover.
- Multi-currency transactions.
- Foreign exchange gains and losses.
- Cost centres.
- Department accounting.
- Project accounting.
- Budgets.
- Consolidation.

## Financial reports

- Trial balance.
- Balance sheet.
- Profit and loss statement.
- Cash flow statement.
- General ledger.
- Day book.
- Cash book.
- Bank book.
- Receivables ageing.
- Payables ageing.
- Outstanding invoices.
- Account statements.
- Expense analysis.
- Budget versus actual.
- Cash flow forecast.
- Working capital analysis.
- Financial ratios.
- Comparative reporting.
- Period-wise reports.
- Consolidated financial statements.

Every report must be traceable to underlying records.

Users must be able to click a financial number and drill down to its source transactions.

## Accounting invariants

Enforce:

- Total debits equal total credits.
- Valid accounts.
- Valid accounting periods.
- Valid entity ownership.
- Valid currencies.
- Appropriate tax account mappings.
- Unique posting relationships.
- Idempotent posting.
- No unauthorised posting.
- No posting into closed periods.
- No silent deletion of posted transactions.
- No silent modification of historical financial records.

Use integers in appropriate minor units or validated fixed-precision decimal arithmetic.

Never use ordinary floating-point arithmetic for authoritative monetary calculations.

Represent quantities, currencies, tax rates and exchange rates using appropriate precision policies.

Document rounding rules.

Use transactional database functions or services to ensure all related accounting effects succeed together or fail together.

## Document lifecycle

Support controlled transitions:

Draft → Submitted → Approved → Posted → Settled or Reversed

Not every document needs every state, but each state machine must be explicit.

Posted entries are immutable in ordinary workflows.

Corrections must create traceable amendments, adjustments, credit notes or reversals as applicable.

---

# 11. Sales and invoicing

Build a comprehensive sales management system.

Support:

- Leads.
- Estimates.
- Quotations.
- Proforma invoices.
- Sales orders.
- Tax invoices.
- Retail invoices.
- Bills of supply.
- Delivery challans.
- Debit notes.
- Credit notes.
- Sales returns.
- Recurring invoices.
- Subscriptions.
- Advance invoices.
- Milestone billing.
- Partial fulfilment.
- Partial invoicing.
- Multi-currency invoices.
- Export invoices.
- SEZ transactions.
- B2B and B2C invoices.
- Service invoices.
- Job-work invoices.
- Customer purchase-order references.

Allow seamless conversion:

Quotation → Sales order → Delivery → Invoice → Payment

Support:

- Product variants.
- Custom units.
- Quantity conversion.
- Price lists.
- Customer-specific pricing.
- Volume discounts.
- Line-level discounts.
- Invoice-level discounts.
- Tax-inclusive and tax-exclusive pricing.
- Freight.
- Packaging.
- Additional charges.
- Round-off adjustments.
- Payment terms.
- Due dates.
- Retention.
- Multiple shipping and billing addresses.
- Custom fields.
- Attachments.
- Terms and conditions.
- Approval limits.

## Invoice editor

Create an exceptionally efficient invoice editing experience.

Include:

- Spreadsheet-like line-item editing.
- Product autocomplete.
- Customer autocomplete.
- Quick creation of new customers and items.
- Barcode scanning.
- Automatic tax suggestions subject to validation.
- Saved item groups.
- Copying previous invoices.
- Drag-and-drop attachments.
- Side-by-side print preview.
- Keyboard-first workflow.
- Automatic draft saving.
- Duplicate invoice warnings.
- Stock availability indicators.
- Customer credit-limit warnings.
- Outstanding balance indicators.
- Configurable invoice numbering.

Do not force the user through multiple separate modal windows for ordinary data entry.

## Document designer

Build a powerful custom invoice and document template editor.

Support:

- Drag-and-drop layout.
- Company logos.
- Letterheads.
- Headers and footers.
- Custom typography.
- Colours.
- Backgrounds.
- Tables.
- Conditional fields.
- Custom columns.
- QR codes.
- Bank details.
- Signatory blocks.
- Page numbering.
- Multi-page documents.
- Repeating headers.
- A4 and A5 formats.
- Thermal printer layouts.
- Custom page sizes.
- Portrait and landscape formats.
- PDF export.
- Template import and export.
- Print-safe rendering.

Ensure long invoices paginate correctly.

Mandatory statutory fields must not be accidentally omitted from statutory documents.

Sanitise templates and prevent arbitrary script execution.

---

# 12. Purchases and procurement

Implement:

- Purchase requisitions.
- Requests for quotation.
- Supplier quotations.
- Supplier quotation comparison.
- Purchase orders.
- Approval workflows.
- Goods receipt notes.
- Purchase invoices.
- Supplier credit notes.
- Purchase returns.
- Advance payments.
- Partial receipts.
- Landed costs.
- Freight allocation.
- Import duties.
- Supplier price lists.
- Supplier contracts.
- Purchase planning.
- Procurement analytics.
- Supplier performance monitoring.

Implement three-way matching:

Purchase order ↔ Goods receipt ↔ Supplier invoice.

Detect:

- Duplicate bills.
- Excess quantity.
- Incorrect prices.
- Missing deliveries.
- Tax mismatches.
- Unapproved expenditure.
- Unexpected supplier bank-account changes.

Support configurable tolerances and manual review.

---

# 13. COST CONNECT — signature product feature

This is one of the most important differentiating features.

COST must become a secure interconnected business network.

Businesses using COST should be able to transact with one another without manually entering the same information twice.

## Business identities

Each connected company should have:

- Unique COST business identifier.
- Verified account ownership.
- Business profile.
- GSTIN where applicable.
- Company name.
- Optional public directory listing.
- Configurable discoverability.
- Verified communication channels.
- Connection request controls.

A GSTIN alone does not prove ownership of a business.

Implement appropriate business verification and prevent company impersonation.

## Invoice delivery

Example:

Company A creates a sales invoice for Company B.

Company A selects Send to COST.

Company B receives the invoice inside its COST inbox.

Company B can:

- Review.
- Accept.
- Reject.
- Request clarification.
- Request correction.
- Match to an existing purchase order.
- Assign expense or inventory accounts.
- Allocate cost centres.
- Review tax treatment.
- Review supporting documents.
- Detect existing duplicate invoices.

Acceptance must create the appropriate purchase bill or draft in Company B's accounting system according to its approval settings.

The receiving company must retain control of whether accounting entries are posted.

An invoice must never automatically modify the receiver's books without appropriate authorisation.

## Accounting example

Company A issues a ₹1,00,000 taxable invoice with ₹18,000 GST.

Company A:

- Debit accounts receivable: ₹1,18,000.
- Credit revenue: ₹1,00,000.
- Credit output GST: ₹18,000.

Company B accepts the invoice.

For an eligible domestic purchase of the relevant type:

- Debit the appropriate expense, inventory or asset account: ₹1,00,000.
- Debit eligible input GST: ₹18,000.
- Credit accounts payable: ₹1,18,000.

Actual GST treatment depends on place of supply, eligibility and transaction circumstances.

Test this complete workflow with two independently authenticated businesses.

## Secure implementation

Implement:

- Immutable document snapshots.
- Cryptographic content hashes.
- Sender identity.
- Receiver identity.
- Unique exchange identifiers.
- Version history.
- Delivery status.
- Acceptance status.
- Rejection reasons.
- Idempotency.
- Expiry.
- Transactional acceptance.
- Reliable event processing.
- Attachment access controls.
- Replay protection.
- Rate limits.
- Revocable sharing links where appropriate.

The original invoice and received accounting document must remain independently controlled.

If the original document changes, send an amendment or appropriate credit/debit note rather than silently changing the receiver's books.

## Extend COST Connect

Support interconnected:

- Quotations.
- Purchase orders.
- Order confirmations.
- Delivery challans.
- Goods receipt acknowledgements.
- Credit notes.
- Debit notes.
- Statements of account.
- Payment confirmations.
- Balance confirmations.
- Reconciliation requests.
- Dispute resolution.
- Supplier onboarding.
- Purchase enquiries.

## Bilateral reconciliation

Allow connected businesses to compare:

- Invoice references.
- Outstanding invoices.
- Payment references.
- Credit notes.
- Recorded payments.
- Outstanding balances.

Identify differences while sharing only information authorised by both parties.

Allow selective disclosure.

Never expose a company's complete ledger or financial position to a trading partner.

## Non-COST customers

Support:

- PDF sharing.
- Email.
- WhatsApp sharing.
- Structured invoice file export.
- Secure browser links.
- Optional invitation to join COST.

Create an interoperable, versioned structured invoice format.

Evaluate relevant standards, including UBL and other applicable electronic invoicing specifications.

Do not lock users into a proprietary file format.

---

# 14. CA and accountant ecosystem

Create a dedicated accountant portal.

This must be a real, authenticated workspace, not simply a renamed ordinary user account.

## CA account

A CA or authorised accounting professional should be able to:

- Manage multiple clients.
- Request client access.
- Accept invitations.
- Switch between authorised clients.
- View accounting health.
- Review financial records.
- Monitor pending reconciliations.
- Prepare tax reports.
- Request missing documents.
- Suggest adjustments.
- Create journal drafts.
- Review transaction history.
- Export reports.
- Communicate with clients.

Do not represent users as verified CAs unless their professional credentials have been appropriately verified.

## Business-owner permissions

Business owners must be able to grant or deny access to:

- Sales.
- Purchases.
- Accounting.
- Bank transactions.
- GST reports.
- Payroll.
- Inventory.
- Financial statements.
- Attachments.
- Audit logs.
- Journal entry drafts.
- Journal posting.
- Reconciliation.
- Exports.
- Specific branches.
- Specific financial years.
- Specific date ranges.

Support:

- Read-only access.
- Comment-only access.
- Draft creation.
- Review privileges.
- Approval privileges.
- Posting privileges.
- Expiry dates.
- Temporary access.
- Immediate revocation.
- Access history.
- Permission templates.

Enforce every permission at the server or trusted data boundary.

Hiding a frontend button is not access control.

Revoked access must prevent future authorised requests immediately. Explain that documents previously downloaded by a recipient cannot generally be remotely erased.

## CA collaboration

Build:

- Document request lists.
- Year-end closing checklists.
- Outstanding information requests.
- Review comments.
- Adjustment proposals.
- Approval inbox.
- Reconciliation workspace.
- Audit evidence attachments.
- Working-paper references.
- Financial reporting workspace.

Allow owners to approve adjustments before posting where required.

## CA dashboard

Show only permitted information:

- Client list.
- Pending client tasks.
- GST deadlines.
- Outstanding document requests.
- Unreconciled transactions.
- Books-closing status.
- Review status.
- Pending approvals.

Do not allow one client's data to leak into another client's workspace.

---

# 15. Indian GST and statutory compliance

Build a dedicated, versioned Indian tax engine.

Use official sources rather than hardcoded assumptions or unverified internet examples.

Official references:

https://www.gst.gov.in/

https://www.gstn.org.in/

https://cbic-gst.gov.in/

https://einvoice.gst.gov.in/

https://www.gstn.org.in/e-invoicing

https://einvoice6.gst.gov.in/content/api-integration/

https://ewaybillgst.gov.in/

https://docs.ewaybillgst.gov.in/

https://www.incometax.gov.in/

https://www.mca.gov.in/

https://www.icai.org/

Implement applicable support for:

- GSTIN validation.
- HSN and SAC.
- CGST.
- SGST.
- IGST.
- UTGST.
- Cess.
- Place of supply.
- Time of supply.
- Taxable value.
- Tax-inclusive pricing.
- Exempt supplies.
- Nil-rated supplies.
- Non-GST supplies.
- Composite and mixed supplies.
- Reverse charge.
- Input tax credit.
- ITC eligibility.
- ITC reversals.
- Composition scheme.
- Export under LUT.
- Export with payment of IGST.
- SEZ supplies.
- Multiple GST registrations.
- Advances where applicable.
- Credit and debit notes.
- TDS.
- TCS.
- Financial-year-specific tax rules.

Do not assume GST rates are permanently fixed.

Use effective-dated, auditable tax rule tables.

Store the tax rule version used by each posted transaction.

Historical documents must not be recalculated silently when rates change.

## GST reports

Support applicable workflows for:

- GSTR-1.
- GSTR-1A where applicable.
- GSTR-3B.
- GSTR-2B reconciliation.
- Invoice Management System workflows where applicable.
- GSTR-9 and GSTR-9C preparation where applicable.
- HSN summaries.
- Tax liability summaries.
- ITC registers.
- Tax payment reconciliation.
- Sales and purchase registers.

Produce validated JSON, Excel or other official formats where supported.

## E-invoicing

Support:

- Eligibility rules.
- Official payload generation.
- Schema validation.
- Sandbox testing.
- IRN retrieval.
- Signed QR code handling.
- Cancellation.
- Error reconciliation.
- Retry-safe submissions.
- Official status tracking.

Never fabricate an IRN, acknowledgement number, signed QR code or successful filing response.

## E-way bills

Support:

- Eligibility checks.
- Transporter information.
- Vehicle information.
- Distance information.
- Part A and Part B workflows.
- Applicable document generation.
- Cancellation and extension workflows where supported.
- Official validation.

## Integration restrictions

Direct government integrations may require approved providers, onboarding, credentials, eligible GST registrations or commercial arrangements.

Implement clear adapter interfaces and credential configuration.

When direct credentials are unavailable, provide reliable validated export/import workflows and clearly label integration status.

Do not scrape protected government services or bypass their authentication requirements.

Never describe the product as government-certified or fully compliant without appropriate validation.

Obtain professional CA review before commercial launch.

---

# 16. Banking and payment management

Implement:

- Multiple bank accounts.
- Cash accounts.
- Bank transfers.
- Receipts.
- Payments.
- Petty cash.
- Payment vouchers.
- Supplier payments.
- Customer receipts.
- UPI references.
- Cheque management.
- Post-dated cheques.
- Bounced cheques.
- Advance payments.
- Security deposits.
- Retention amounts.
- Bank charges.
- Loan repayments.
- Interest.
- Partial payments.
- Multi-invoice payment allocations.
- Unallocated receipts.
- Overpayments.
- Refunds.

## Bank reconciliation

Support bank statement import through appropriate formats:

- CSV.
- Excel.
- OFX.
- MT940 where applicable.
- Other supported banking exports.

Implement:

- Column mapping.
- Import preview.
- Duplicate detection.
- Exact matching.
- Fuzzy matching suggestions.
- One-to-many matching.
- Many-to-one matching.
- Split transactions.
- Rule-based categorisation.
- Manual adjustments.
- Reconciliation history.

Suggestions must not create unreviewed financial entries.

## Optional payment integrations

Support provider adapters for services such as:

https://razorpay.com/docs/

https://docs.stripe.com/

Implement secure webhook verification and idempotent payment processing.

Do not handle raw card details unnecessarily.

Do not simulate successful payments.

Provide manual workflows without requiring paid payment providers.

---

# 17. Inventory and warehouse management

Create a complete stock management system.

Support:

- Items.
- Services.
- Product variants.
- Categories.
- Brands.
- SKU.
- Barcode.
- QR code.
- Units of measurement.
- Unit conversions.
- Batch numbers.
- Serial numbers.
- Expiry dates.
- Multiple warehouses.
- Storage bins.
- Stock transfers.
- Stock receipts.
- Stock issues.
- Stock reservations.
- Physical stock counts.
- Inventory adjustments.
- Reorder levels.
- Safety stock.
- Purchase suggestions.
- Damaged inventory.
- Scrap.
- Returns.
- Consignment stock.
- Customer-owned stock.

Implement:

- Stock movement ledger.
- FIFO valuation.
- Weighted-average valuation.
- Cost of goods sold.
- Landed cost allocation.
- Stock ageing.
- Batch traceability.
- Stock availability.
- Slow-moving inventory.
- Dead-stock analysis.
- Reorder alerts.
- Inventory reconciliation.

Stock quantity and valuation must be derived from authoritative movements.

Never allow disconnected balance editing to create unexplained inventory changes.

Handle negative-stock policies explicitly.

Integrate inventory accounting with purchases, sales and manufacturing.

---

# 18. Manufacturing and production ERP

This module must be powerful enough for actual manufacturing companies.

Study ERPNext and established manufacturing systems.

Support:

- Bill of materials.
- Multi-level BOM.
- BOM revisions.
- Production recipes.
- Manufacturing orders.
- Work orders.
- Job cards.
- Workstations.
- Machines.
- Operations.
- Routing.
- Production planning.
- Capacity planning.
- Material requirements planning.
- Material reservation.
- Raw material issues.
- Material consumption.
- Work-in-progress.
- Finished goods.
- Scrap and by-products.
- Rework.
- Rejects.
- Subcontracting.
- Job-work challans.
- Quality inspections.
- Batch traceability.
- Production scheduling.
- Labour costing.
- Machine-hour costing.
- Setup costs.
- Overheads.
- Actual versus standard costing.
- Production variance.
- Maintenance scheduling.
- Machine downtime.
- OEE reporting.

## Production dashboard

Build useful visualisations for:

- Active work orders.
- Workstation load.
- Machine utilisation.
- Production delays.
- Material shortages.
- Jobs awaiting inspection.
- Bottlenecks.
- Production costs.
- Delivery deadlines.

Include:

- Kanban board.
- Gantt view.
- Calendar view.
- Workstation view.
- Operator-friendly mobile job cards.

## Special manufacturing industry packs

The general ERP must remain suitable for all businesses.

Implement optional industry-specific extensions rather than hardcoding factory-specific rules into the accounting engine.

### Sheet metal and fabrication pack

Use Sachin Industries as an example configuration.

Support:

- Laser cutting.
- CNC bending.
- Shearing.
- Welding.
- Fabrication.
- Surface treatment.
- Outside processing.

Example factory capabilities:

- CNC press brake: up to 8 metres.
- Shearing machine: up to 8 metres.
- Example bending and shearing thickness limit: 25 mm, subject to machine and material constraints.
- Fiber laser: 12 kW.
- Cutting bed: 8,000 × 2,500 mm.
- Example maximum cutting thickness: 40 mm, subject to actual process feasibility.

Implement configurable:

- Machine capabilities.
- Material types.
- Material thickness.
- Available dies and tooling.
- Bending feasibility.
- Cutting length.
- Pierce counts.
- Weight.
- Sheet size.
- Remnant inventory.
- Nesting results.
- Material certificates.
- Heat numbers.
- Job-specific material ownership.
- Labour-only costing.
- Material-plus-labour costing.
- Transport charges.

Support future DXF, DWG and CAD integration through a separate adapter.

Use the following only as example configurable costing rules, not universal hardcoded prices:

Laser cutting:

Thickness in mm × cutting length in metres × configured rate.

Example adjustable rate: ₹6–₹25 per mm per metre.

Bending and shearing:

Weight in kg × configured processing rate.

Example adjustable rate: ₹5–₹12 per kg.

Example minimum order amount: ₹1,000.

Support quantity-based pricing, setup charges, urgency, material-specific rates and customer-specific agreements.

Provide transparent quotations and costing breakdowns.

Connect quotation approval to production jobs, delivery challans, invoices and profitability.

---

# 19. CRM and customer management

Build an integrated CRM.

Support:

- Leads.
- Contacts.
- Organisations.
- Opportunities.
- Sales pipelines.
- Customer segmentation.
- Follow-ups.
- Tasks.
- Notes.
- Communication history.
- Appointments.
- Sales activities.
- Customer documents.
- Credit limits.
- Customer-specific pricing.
- Sales forecasts.
- Conversion analytics.
- Customer profitability.
- Customer retention analysis.

Provide:

- Kanban view.
- Table view.
- Calendar.
- Timeline.
- Custom pipelines.
- Reminders.
- Automation rules.

Integrate CRM opportunities with quotations, sales orders and invoices.

Avoid duplicate customer records across CRM and accounting.

---

# 20. HR and payroll

Build optional HR modules.

Support:

- Employee records.
- Departments.
- Designations.
- Attendance.
- Leave management.
- Holiday calendars.
- Shifts.
- Timesheets.
- Expense claims.
- Reimbursements.
- Salary structures.
- Earnings and deductions.
- Overtime.
- Bonuses.
- Loans and advances.
- Payroll processing.
- Payslips.
- Payroll accounting.
- Full and final settlement.
- Employee self-service.

Support Indian statutory payroll rules where applicable:

- EPF.
- ESI.
- Professional tax.
- TDS on salary.
- Relevant statutory contributions and reports.

Reference official, current rules and jurisdiction-specific requirements.

Version statutory calculation rules by effective date.

Payroll data must have separate highly restrictive permissions.

Do not expose employee salaries to ordinary business users or CAs unless specifically authorised.

---

# 21. Fixed assets and maintenance

Support:

- Asset registers.
- Asset categories.
- Acquisition.
- Capitalisation.
- Asset locations.
- Depreciation schedules.
- Straight-line depreciation.
- Written-down-value methods.
- Separate book and tax depreciation.
- Asset transfers.
- Asset disposal.
- Asset sale.
- Impairments.
- Maintenance history.
- Service contracts.
- Warranty.
- Scheduled inspections.
- Machinery breakdowns.
- Spare parts.

Automatically generate appropriate accounting entries.

Connect assets to purchase invoices and manufacturing workstations.

---

# 22. Projects and service businesses

Support:

- Projects.
- Tasks.
- Milestones.
- Timesheets.
- Resource allocation.
- Project budgets.
- Project expenses.
- Project materials.
- Project billing.
- Retainers.
- Service contracts.
- Time-based billing.
- Fixed-price billing.
- Milestone billing.
- Project profitability.
- Billable and non-billable hours.
- Project approvals.

Provide Kanban, timeline, Gantt and calendar views.

---

# 23. Point of sale

Implement an optional POS module.

Support:

- Touch-friendly interface.
- Barcode scanning.
- Quick product lookup.
- Fast checkout.
- Discounts.
- Split payments.
- Cash and digital payments.
- Customer identification.
- Returns.
- Exchanges.
- Credit sales.
- Hold and resume cart.
- Shift opening.
- Shift closing.
- Cash reconciliation.
- Thermal printing.
- Offline provisional transactions.
- Stock synchronisation.

Prevent duplicate final transactions after connectivity returns.

Optimise heavily for speed.

---

# 24. Intelligent automation

Build powerful automation without requiring generative AI.

Create a visual workflow builder.

Allow users to define:

Trigger → Conditions → Actions.

Example automations:

- Invoice overdue by seven days → Create reminder.
- Stock below reorder level → Generate purchase requisition draft.
- Purchase exceeds approval limit → Request manager approval.
- Customer accepts quotation → Generate sales order draft.
- CA proposes adjustment → Notify business owner.
- Supplier sends invoice → Notify purchase department.
- Recurring expense due → Generate transaction draft.
- Backup overdue → Notify administrator.
- Work order delayed → Notify production manager.

Implement:

- Scheduled triggers.
- Event triggers.
- Conditional rules.
- Approval steps.
- Notification actions.
- Draft creation.
- Webhooks.
- Execution logs.
- Retry behaviour.
- Loop prevention.
- Permissions.
- Rule version history.

Never permit automation rules to bypass accounting validations, user permissions or required approval controls.

---

# 25. Optional AI features

AI must be optional.

Core ERP functionality must never depend on paid AI APIs.

Support useful features such as:

- Invoice OCR.
- Receipt scanning.
- Suggested expense categorisation.
- Duplicate detection.
- Anomaly detection.
- Natural-language report search.
- Natural-language navigation.
- Summaries of financial performance.
- Suggested collection priorities.
- Cash flow insights.
- Inventory replenishment suggestions.

Evaluate local OCR:

https://github.com/naptha/tesseract.js

Evaluate optional local or user-configured AI providers:

https://ollama.com/

https://webllm.mlc.ai/

Implement provider-neutral interfaces.

Require explicit consent before sending confidential business data to external AI services.

Do not allow AI to silently post financial transactions, modify tax rates, approve payments or invent accounting figures.

Show supporting source records for financial insights.

Natural-language questions such as "How much money did I make this month?" must query verified accounting data, not generate speculative answers.

---

# 26. Dashboard and business intelligence

The dashboard must be exceptional.

Build separate configurable dashboards for:

- Business owner.
- Accountant.
- Sales team.
- Purchasing team.
- Inventory manager.
- Production manager.
- HR manager.
- CA.
- Cashier.

## Owner dashboard

Potential widgets:

- Total revenue.
- Gross profit.
- Net profit.
- Bank balances.
- Cash balances.
- Receivables.
- Payables.
- GST liability.
- Cash flow.
- Revenue trends.
- Expense breakdown.
- Customer profitability.
- Top-selling items.
- Inventory value.
- Outstanding quotations.
- Pending payments.
- Upcoming deadlines.
- Pending approvals.
- Production performance.
- Sales forecasts.

## Custom dashboards

Users must be able to:

- Add widgets.
- Remove widgets.
- Rearrange widgets.
- Resize widgets.
- Save layouts.
- Create multiple dashboards.
- Choose chart styles.
- Configure filters.
- Save date ranges.
- Share authorised dashboard templates.
- Reset layouts.

Dashboard values must come from real business data.

Provide comparison with previous periods and meaningful explanations of each metric.

Show loading, empty, error and stale-data states.

## Report builder

Implement:

- Filter builder.
- Grouping.
- Sorting.
- Date ranges.
- Pivot-like reports.
- Aggregations.
- Custom columns.
- Calculated fields using a safe expression system.
- Saved report templates.
- Chart visualisations.
- PDF export.
- Excel export.
- CSV export.
- Scheduled report delivery where configured.

Do not permit arbitrary SQL execution by ordinary users.

Respect financial data permissions for every report and export.

---

# 27. Extensive software customisation

The user should be able to customise COST without editing source code.

Support:

- Custom fields.
- Custom forms.
- Custom document templates.
- Custom statuses.
- Custom dashboards.
- Custom navigation.
- Custom numbering schemes.
- Custom reports.
- Custom approval workflows.
- Custom automation.
- Custom roles.
- Custom themes.
- Custom terminology.
- Custom units.
- Custom business categories.
- Custom cost centres.
- Saved table views.
- Column visibility.
- Column ordering.
- Saved filters.

Support industry presets:

- Freelancers.
- Consultants.
- Retailers.
- Wholesalers.
- Manufacturers.
- Fabricators.
- Distributors.
- Restaurants.
- Agencies.
- Construction businesses.
- Service providers.

Allow modules to be enabled or disabled.

Disabled modules should not clutter the interface.

Customisation must not compromise accounting rules or statutory document requirements.

Implement extension APIs with versioning and permission boundaries.

---

# 28. Search, productivity and interaction

Implement universal search.

Users should be able to search:

- Invoice numbers.
- Customer names.
- Supplier names.
- GSTINs.
- Products.
- Journal entries.
- Payment references.
- Reports.
- Settings.
- Employees.
- Projects.
- Work orders.
- Purchase orders.

Build a command palette similar in usability to modern productivity applications.

Support commands such as:

- Create invoice.
- Record receipt.
- Open trial balance.
- Find overdue customers.
- Switch company.
- Import bank statement.
- Open CA workspace.

Implement:

- Recent searches.
- Recent documents.
- Favourites.
- Pinned pages.
- Saved views.
- Keyboard shortcuts.
- Contextual menus.
- Bulk actions.
- Duplicate document.
- Undo for appropriate non-financial UI actions.
- Confirmation for irreversible operations.

Posted financial records must use controlled correction workflows rather than generic destructive undo.

---

# 29. Notifications and collaboration

Implement:

- In-app notification centre.
- Assigned tasks.
- Mentions.
- Document comments.
- Approval requests.
- Invoice inbox notifications.
- Payment reminders.
- Customer messages.
- Supplier messages.
- CA requests.
- Activity timelines.

Support optional:

- Email notifications.
- Browser push.
- WhatsApp sharing.
- SMS integrations through authorised providers.

Do not make paid messaging services mandatory.

Users must be able to control notification preferences.

Avoid excessive notifications.

---

# 30. Security architecture

Treat COST as a financial-data application requiring serious security engineering.

Use:

https://owasp.org/projects/asvs/

https://cheatsheetseries.owasp.org/

## Authentication

Implement:

- Secure registration.
- Email verification.
- Login.
- Password reset.
- Session management.
- Optional passkeys where supported.
- Multi-factor authentication.
- Device management.
- Session revocation.
- Brute-force protection.
- Secure token handling.
- Suspicious login alerts.

## Authorisation

Implement:

- Role-based access control.
- Scoped permissions.
- Company membership validation.
- Branch-level permissions.
- Module-level permissions.
- Record-level restrictions where appropriate.
- Approval limits.
- CA access grants.
- Temporary grants.
- Least privilege.
- Deny-by-default behaviour.

Every API, database function, report, export, attachment download and background job must enforce the appropriate tenant and permission boundaries.

## Application protection

Protect against:

- Cross-tenant data access.
- IDOR and broken object-level authorisation.
- SQL injection.
- XSS.
- CSRF.
- SSRF.
- Malicious file uploads.
- Zip bombs.
- Unsafe XML processing.
- CSV formula injection.
- Replay attacks.
- Duplicate financial submissions.
- Privilege escalation.
- Session theft.
- Credential stuffing.
- Mass assignment.
- Insecure direct database access.
- Webhook forgery.
- Supply-chain vulnerabilities.

Use:

- HTTPS.
- Secure headers.
- Content Security Policy.
- Appropriate cookies.
- Rate limiting.
- Schema validation.
- Sanitisation.
- Private attachment storage.
- Short-lived signed URLs.
- Secrets management.
- Dependency scanning.

Never expose service-role database credentials in frontend code.

Never commit real credentials or customer financial data to GitHub.

---

# 31. Audit trail and financial integrity

Build a comprehensive, append-only financial audit system.

Record:

- Actor identity.
- Company.
- Timestamp.
- Action.
- Document type.
- Document ID.
- Previous values.
- New values.
- Reason for change.
- Approval references.
- Relevant device or session information.
- Operation outcome.

Record financial changes and their audit records within the same transaction where possible.

Do not permit normal users, including business administrators, to silently disable financial audit trails.

Support tamper-evident hashing or chaining with protected independent checkpoints where appropriate.

Do not describe ordinary database logs as absolutely tamper-proof.

Implement:

- Audit history viewer.
- Field-level comparison.
- Audit export.
- Financial period locking.
- Closing checklists.
- Controlled period reopening.
- Approval for sensitive changes.
- Reversal history.
- Reconciliation reports.
- Data integrity checks.

Design for applicable Indian accounting edit-log obligations.

Seek independent professional validation before claiming statutory audit-trail compliance.

---

# 32. Backup, restoration and data ownership

Implement:

- Automatic backup scheduling where supported.
- Manual backups.
- Encrypted backup files.
- Versioned backup format.
- Backup manifests.
- Integrity checks.
- Backup validation.
- Selective export.
- Complete company export.
- Restoration wizard.
- Restoration preview.
- Schema migration.
- Recovery documentation.
- Optional cloud backups.
- Recovery testing.

Support user-configured storage destinations where available.

In local-only mode, explain the limitations of browser-based scheduling and storage.

Do not pretend backups are running when the installed PWA is closed and the operating system prevents background execution.

Prevent accidental overwriting of existing company data during restoration.

Maintain legally required records according to applicable retention requirements.

---

# 33. Import and migration tools

Make switching to COST extremely easy.

Support verified import workflows for:

- Tally XML.
- Tally CSV/Excel exports.
- Zoho Books exports.
- Vyapar exports.
- ERPNext exports.
- Generic CSV.
- Excel.
- Original GST billing software JSON and backups.

Do not depend on undocumented proprietary formats without verified support.

Implement an import mapping wizard.

Support:

- Preview.
- Field mapping.
- Account mapping.
- Tax mapping.
- Duplicate detection.
- Dry run.
- Validation.
- Error reports.
- Transactional imports.
- Rollback of unposted import batches.
- Import history.
- Opening balance migration.
- Reconciliation against source totals.

Verify that migrated financial statements match source records within documented tolerances.

Never silently drop invalid transactions.

---

# 34. Public website and commercial readiness

Build a polished public website separate from the authenticated ERP workspace.

It must communicate the product's value clearly.

Pages:

- Homepage.
- Features.
- Accounting.
- GST.
- Inventory.
- Manufacturing.
- COST Connect.
- CA portal.
- Security.
- Pricing.
- Downloads and installation.
- Documentation.
- Help centre.
- Product updates.
- Contact.
- Login.
- Registration.
- Privacy policy.
- Terms.
- Responsible security disclosure.

Use tasteful animation, original product illustrations and real screenshots of working features.

Do not use fake testimonials, customer counts, certifications, ratings or unsupported marketing claims.

## Commercial model

Prepare configurable licensing and entitlement infrastructure for:

- Local Edition.
- Connected Edition.
- Professional Edition.
- Accountant Edition.
- Enterprise Edition.

The owner must be able to define which features belong to each edition.

Potential monetisation:

- Free local accounting.
- Paid managed hosting.
- Premium automation.
- Advanced manufacturing.
- Multi-user collaboration.
- CA practice management.
- Business network features.
- Advanced analytics.
- White-label deployments.
- Setup and migration services.
- Support contracts.

Do not force subscriptions during development.

If paid plans are configured, implement server-side entitlement enforcement, checkout verification and subscription lifecycle management.

Do not hold existing accounting data hostage because a subscription expires.

Allow appropriate read-only access, export and migration according to documented policies.

## Platform administration

Create a separate operator console for authorised platform administrators.

Support:

- Company registrations.
- Account status.
- Usage metrics.
- Plan management.
- Feature flags.
- System health.
- Support requests.
- Integration health.
- Abuse management.
- Audit history.

Platform administrators should not have unrestricted routine access to private customer books.

Any exceptional support access must be scoped, time-limited, justified and logged.

---

# 35. Hosting and deployment

The project must deploy cleanly to Vercel when the owner connects the repository.

References:

https://vercel.com/docs

https://vercel.com/docs/plans/hobby

https://vercel.com/docs/limits/fair-use-guidelines

https://vercel.com/pricing

https://supabase.com/pricing

Important:

Vercel's Hobby plan is for personal, non-commercial usage under its current terms. Do not design the commercial operation around violating those terms.

Support development deployments and appropriate production hosting.

Provide alternative self-hosted deployment instructions.

## Required configuration

Create:

- README.md.
- .env.example.
- .gitignore.
- Appropriate build configuration.
- Vercel configuration where needed.
- Dockerfile.
- docker-compose configuration.
- Database migrations.
- Seed scripts.
- Development setup.
- Production setup.
- Environment validation.
- Health-check endpoints.
- CI/CD workflows.

Provide clear commands for:

- Installing dependencies.
- Starting local development.
- Running migrations.
- Starting local database services.
- Running tests.
- Building production.
- Starting production.
- Creating backups.
- Restoring backups.

Example environment variable categories:

- Application URL.
- Database connection.
- Public authentication configuration.
- Server-only credentials.
- File storage.
- Email.
- Optional payment integrations.
- Optional GST integrations.
- Optional AI integrations.

Never put actual production secrets in example files.

The app must fail clearly and safely if mandatory connected-mode configuration is missing.

Local mode must remain available without requiring optional paid integrations.

---

# 36. Database design

Create a comprehensive, normalised database schema.

Include appropriate tables for:

- Users.
- Organisations.
- Companies.
- Branches.
- Memberships.
- Roles.
- Permissions.
- Access grants.
- CA profiles.
- CA client relationships.
- Contacts.
- Customers.
- Suppliers.
- Addresses.
- Financial years.
- Accounting periods.
- Accounts.
- Journal entries.
- Journal lines.
- Documents.
- Document lines.
- Sales orders.
- Purchase orders.
- Invoices.
- Credit notes.
- Debit notes.
- Payments.
- Payment allocations.
- Bank accounts.
- Bank transactions.
- Reconciliation records.
- Tax registrations.
- Tax rates.
- Tax rules.
- Tax snapshots.
- Items.
- Units.
- Price lists.
- Warehouses.
- Stock movements.
- Valuation layers.
- Batches.
- Serial numbers.
- BOMs.
- BOM revisions.
- Work orders.
- Operations.
- Machines.
- Production records.
- Assets.
- Depreciation.
- Employees.
- Payroll.
- Projects.
- Tasks.
- Timesheets.
- Custom fields.
- Custom values.
- Workflow definitions.
- Workflow executions.
- Notifications.
- Attachments.
- Document exchange.
- Exchange events.
- Outbox events.
- Idempotency records.
- Audit events.
- Backup records.
- Integration configurations.

Adapt names and decomposition to the validated domain architecture.

Use appropriate:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Check constraints.
- Composite tenant-scoped relationships.
- Indexes.
- Transaction isolation.
- Concurrency controls.
- Version columns.
- Effective dates.

Avoid storing important relationships in arbitrary JSON blobs.

Use JSONB only where flexibility is beneficial and does not undermine integrity.

---

# 37. Performance requirements

Optimise the product for ordinary business computers and modern mobile devices.

Implement:

- Server-side pagination.
- Virtualised long tables.
- Indexed searches.
- Lazy-loaded modules.
- Route-level code splitting.
- Efficient charts.
- Debounced search.
- Query caching.
- Background processing.
- Efficient PDF generation.
- Web Workers for appropriate expensive local operations.
- Database connection pooling.
- Query optimisation.
- Appropriate report materialisation.

Do not load every invoice, product or ledger entry into memory to render a single page.

Test using synthetic datasets containing:

- 10,000 customers.
- 50,000 items.
- 100,000 invoices.
- 1,000,000 journal lines.
- Multiple companies.
- Concurrent employees.

Measure realistic performance.

Set documented latency and throughput targets based on test hardware and infrastructure.

Record actual benchmark results rather than inventing performance numbers.

---

# 38. Automated testing

Testing is mandatory.

Use suitable tools such as:

https://vitest.dev/

https://playwright.dev/

https://testing-library.com/

Implement:

- Unit tests.
- Integration tests.
- Database transaction tests.
- API tests.
- End-to-end browser tests.
- Visual regression tests.
- Accessibility tests.
- Permission tests.
- Security tests.
- Data migration tests.
- Backup and recovery tests.
- Offline synchronisation tests.
- Load tests.

## Mandatory accounting scenarios

Test at least:

1. Intrastate GST sale.
2. Interstate GST sale.
3. GST-inclusive pricing.
4. GST-exclusive pricing.
5. Multiple GST rates.
6. Discounts and additional charges.
7. Tax rounding.
8. Purchase invoice posting.
9. Partial customer receipt.
10. One receipt allocated across multiple invoices.
11. Customer overpayment.
12. Supplier advance.
13. Sales return.
14. Credit note.
15. Debit note.
16. Transaction reversal.
17. Expense accrual.
18. Loan repayment.
19. Fixed asset purchase.
20. Depreciation.
21. Foreign currency transaction.
22. Financial-year rollover.
23. Posting into a locked period.
24. Duplicate invoice submission.
25. Concurrent invoice creation.
26. Interrupted database transaction.
27. Stock purchase and sale.
28. FIFO or weighted-average valuation.
29. Manufacturing material consumption.
30. Finished goods production.
31. Profit and loss reconciliation.
32. Balance sheet balancing.
33. Bank reconciliation.
34. Backup and restore.
35. Data migration.

For each scenario, validate underlying journal entries and financial reports.

Do not test only the visual appearance of the transaction.

## Mandatory security scenarios

Test:

- Company A cannot access Company B's records.
- Unauthorised employees cannot view confidential reports.
- CA expiry is enforced.
- Revoked CA access is rejected.
- A user cannot grant themselves privileges.
- Direct API calls cannot bypass restrictions.
- Private attachments cannot be accessed by unauthorised users.
- Duplicate event delivery cannot create duplicate financial entries.
- Malicious input is safely rejected.
- Closed periods cannot be bypassed through alternate endpoints.

## Mandatory COST Connect scenarios

Test two separate authenticated businesses.

1. Company A creates an invoice.
2. Company A sends it to Company B.
3. Company B receives the exact authorised document snapshot.
4. Company B accepts it.
5. The purchase document and accounting effects are created correctly.
6. Repeated acceptance cannot duplicate the purchase.
7. Company B can reject another invoice without posting.
8. Company A cannot silently edit Company B's books.
9. Amendments create traceable events.
10. Both companies reconcile permitted outstanding balances.

## Mandatory offline scenarios

Test:

- Application launch without internet.
- Local transaction creation.
- Offline drafts.
- Connection recovery.
- Multiple-device conflicting changes.
- Duplicate queued operations.
- Interrupted synchronisation.
- Schema upgrades.
- Storage exhaustion.
- Backup recovery.

All important failures must produce useful messages rather than unexplained crashes.

---

# 39. Development execution sequence

Do not attempt to implement dozens of disconnected modules simultaneously.

Execute complete vertical slices in a logical order.

## Phase 0 — Repository and research

- Clone the upstream repository.
- Pin and record the analysed upstream commit.
- Inspect existing destination code.
- Complete source and licence review.
- Create upstream feature matrix.
- Identify existing tests.
- Record architecture decisions.
- Establish CI and documentation.

## Phase 1 — Application foundation

- Design system.
- Responsive application shell.
- PWA support.
- Authentication.
- Company onboarding.
- Database.
- Permissions.
- Local storage.
- Settings.
- Theme customisation.

## Phase 2 — Accounting foundation

- Chart of accounts.
- Transactional journal posting.
- Opening balances.
- Trial balance.
- General ledger.
- Profit and loss.
- Balance sheet.
- Period locking.
- Audit trail.

## Phase 3 — Billing and statutory functionality

- Sales.
- Purchases.
- Invoice templates.
- Payment allocation.
- Credit and debit notes.
- GST engine.
- Tax exports.
- Import/export.

## Phase 4 — COST Connect and CA portal

- Business identities.
- Secure document exchange.
- Invoice acceptance.
- Duplicate protection.
- CA accounts.
- Granular permissions.
- Revocation.
- Collaboration.
- Bilateral reconciliation.

## Phase 5 — Operational ERP

- Inventory.
- Warehouses.
- Manufacturing.
- Procurement.
- CRM.
- Projects.
- Fixed assets.
- POS.
- HR.
- Payroll.

## Phase 6 — Advanced capabilities

- Automation.
- Custom forms.
- Report builder.
- Dashboard customisation.
- Intelligent search.
- Optional AI.
- Integrations.
- Industry packs.

## Phase 7 — Commercial readiness

- Marketing website.
- Product entitlements.
- Documentation.
- Migration wizard.
- Backup and disaster recovery.
- Performance optimisation.
- Security review.
- Accessibility review.
- Deployment packaging.

## Phase 8 — Release validation

- Complete all automated tests.
- Perform end-to-end testing.
- Review actual browser screenshots.
- Reconcile financial statements.
- Conduct permission testing.
- Conduct tax validation.
- Review legal and licensing obligations.
- Prepare professional accounting review.
- Fix identified defects.
- Generate a release report.

After each phase:

- Run relevant tests.
- Fix failures.
- Update implementation status.
- Commit completed work.
- Preserve a runnable application.

Continue through the phases rather than stopping at the first working dashboard.

---

# 40. Definition of done

A feature is complete only when:

- The user interface is implemented.
- The underlying business logic is implemented.
- Data is persisted correctly.
- Permissions are enforced.
- Required accounting effects occur.
- Loading states work.
- Empty states work.
- Validation works.
- Errors are handled.
- Mobile behaviour works.
- Accessibility requirements are addressed.
- Tests pass.
- Documentation is updated.

The product cannot be labelled production-ready until release-blocking issues have been resolved.

A finished deliverable must contain:

1. Complete application source code.
2. Working accounting engine.
3. Working database migrations.
4. Functional business modules.
5. Installable PWA.
6. Secure authentication.
7. Company and employee access controls.
8. Functional COST Connect.
9. Functional CA portal.
10. Functional local operating mode.
11. Connected operating mode.
12. Backup and recovery.
13. Import and migration tooling.
14. High-quality light and dark themes.
15. Original product branding.
16. Automated test suite.
17. Security and compliance documentation.
18. Developer documentation.
19. User documentation.
20. Deployment configuration.
21. Commercial hosting and licensing guidance.
22. Accurate feature status report.
23. Meaningful Git commits.
24. A successful push to the authorised destination repository, if permissions permit.

Do not claim government certification, completed penetration testing, professional accounting approval or verified production deployment unless those activities actually occurred.

Document external services requiring credentials and testing.

---

# 41. Final engineering report

When concluding a development session, provide:

- What has actually been implemented.
- What has been tested.
- Actual test results.
- Build results.
- Remaining defects.
- Security findings.
- Compliance limitations.
- Features requiring external credentials.
- Screenshots of the real application.
- Database migration instructions.
- Setup instructions.
- Deployment instructions.
- Latest Git commit SHA.
- Repository push status.
- Remaining release blockers.

Classify features accurately:

- Implemented and tested.
- Implemented but not fully tested.
- Awaiting external configuration.
- Awaiting professional validation.
- Incomplete.

Do not hide unfinished work behind percentages or promotional descriptions.

---

# 42. Final instruction

Begin immediately.

Inspect the repositories, study the supplied design references, establish the architecture, and start building the actual product.

Do not respond with only a plan.

Do not stop at a dashboard.

Do not create dozens of placeholder pages.

Do not sacrifice financial accuracy for speed.

Do not compromise security for convenience.

Do not make the interface unnecessarily complicated simply because the backend is powerful.

Create a product that feels as intuitive and polished as modern consumer software while providing the depth and reliability expected from professional ERP and accounting software.

The owner must be able to take the completed repository, configure the required services, connect it to an appropriate hosting provider, test it, complete professional validation and commercially launch it.

Build COST as a serious long-term software product.