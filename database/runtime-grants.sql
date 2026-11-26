-- Run as the migration owner after applying migrations. Provision cost_app separately.
REVOKE ALL ON SCHEMA cost FROM PUBLIC;
GRANT USAGE ON SCHEMA cost TO cost_app;
GRANT SELECT,INSERT ON cost.companies,cost.memberships,cost.events,cost.actions,cost.accounts,cost.journals,
 cost.journal_lines,cost.invoices,cost.allocations,cost.partners,cost.exchanges,cost.usage_windows,cost.sessions,
 cost.items,cost.stock_movements,cost.recipes,cost.recipe_materials,cost.bank_rows,cost.bank_matches TO cost_app;
GRANT UPDATE(projection,revision) ON cost.companies TO cost_app;
GRANT UPDATE(role,expires_at),DELETE ON cost.memberships TO cost_app;
GRANT UPDATE(status,reason,purchase_id) ON cost.exchanges TO cost_app;
GRANT UPDATE(window_start,hits) ON cost.usage_windows TO cost_app;
GRANT SELECT,INSERT,DELETE ON cost.balance_consents TO cost_app;
GRANT UPDATE(company_id) ON cost.balance_consents TO cost_app;
GRANT DELETE ON cost.sessions,cost.bank_matches TO cost_app;
-- PostgreSQL requires UPDATE privilege on at least one column to acquire a row lock.
GRANT UPDATE(expires_at) ON cost.sessions TO cost_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA cost TO cost_app;

