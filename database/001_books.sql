CREATE SCHEMA IF NOT EXISTS cost;
REVOKE ALL ON SCHEMA cost FROM PUBLIC;
SET LOCAL search_path TO cost, pg_catalog;
CREATE TABLE companies (
  id uuid PRIMARY KEY, name text NOT NULL, state_code text NOT NULL,
  revision bigint NOT NULL DEFAULT 0 CHECK (revision >= 0), projection jsonb NOT NULL
);
CREATE TABLE memberships (
  company_id uuid NOT NULL REFERENCES companies, user_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('owner','bookkeeper','reviewer')), expires_at timestamptz,
  PRIMARY KEY(company_id,user_id)
);
CREATE INDEX memberships_user ON memberships(user_id,company_id);
CREATE TABLE events (
  company_id uuid NOT NULL REFERENCES companies, revision bigint NOT NULL, operation_id text NOT NULL,
  actor uuid NOT NULL, recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  payload jsonb NOT NULL, PRIMARY KEY(company_id,revision), UNIQUE(company_id,operation_id)
);
CREATE TABLE accounts (
  company_id uuid NOT NULL REFERENCES companies, code text NOT NULL, name text NOT NULL, category text NOT NULL,
  PRIMARY KEY(company_id,code)
);
CREATE TABLE journals (
  company_id uuid NOT NULL, id text NOT NULL, posted_on date NOT NULL, kind text NOT NULL, memo text NOT NULL, reverses text,
  PRIMARY KEY(company_id,id), FOREIGN KEY(company_id,id) REFERENCES events(company_id,operation_id),
  FOREIGN KEY(company_id,reverses) REFERENCES journals, UNIQUE(company_id,reverses)
);
CREATE TABLE journal_lines (
  company_id uuid NOT NULL, journal_id text NOT NULL, line_no int NOT NULL, account text NOT NULL,
  debit bigint NOT NULL CHECK(debit >= 0), credit bigint NOT NULL CHECK(credit >= 0),
  CHECK((debit > 0) <> (credit > 0)), PRIMARY KEY(company_id,journal_id,line_no),
  FOREIGN KEY(company_id,journal_id) REFERENCES journals, FOREIGN KEY(company_id,account) REFERENCES accounts
);
CREATE INDEX journal_by_date ON journals(company_id,posted_on,id);
CREATE INDEX lines_by_account ON journal_lines(company_id,account,journal_id);
CREATE TABLE invoices (
  company_id uuid NOT NULL, id text NOT NULL, number text NOT NULL, party text NOT NULL,
  total bigint NOT NULL CHECK(total > 0), snapshot jsonb NOT NULL,
  PRIMARY KEY(company_id,id), UNIQUE(company_id,number), FOREIGN KEY(company_id,id) REFERENCES journals
);
CREATE TABLE allocations (
  company_id uuid NOT NULL, settlement_id text NOT NULL, invoice_id text NOT NULL, amount bigint NOT NULL CHECK(amount > 0),
  PRIMARY KEY(company_id,settlement_id,invoice_id), FOREIGN KEY(company_id,settlement_id) REFERENCES journals,
  FOREIGN KEY(company_id,invoice_id) REFERENCES invoices
);
CREATE TABLE partners (
  receiver uuid NOT NULL REFERENCES companies, sender uuid NOT NULL REFERENCES companies, PRIMARY KEY(receiver,sender), CHECK(receiver<>sender)
);
CREATE TABLE exchanges (
  id uuid PRIMARY KEY, sender uuid NOT NULL, receiver uuid NOT NULL REFERENCES companies, invoice_id text NOT NULL,
  snapshot jsonb NOT NULL, digest text NOT NULL, status text NOT NULL CHECK(status IN ('sent','accepted','rejected')),
  expires_at timestamptz NOT NULL, reason text, purchase_id text,
  CHECK(sender<>receiver), UNIQUE(sender,invoice_id), FOREIGN KEY(sender,invoice_id) REFERENCES invoices,
  FOREIGN KEY(receiver,purchase_id) REFERENCES invoices
);
CREATE INDEX inbox ON exchanges(receiver,status);
CREATE TABLE actions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, company_id uuid NOT NULL REFERENCES companies,
  actor uuid NOT NULL, kind text NOT NULL, detail jsonb NOT NULL, recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE usage_windows (
  actor uuid PRIMARY KEY, window_start timestamptz NOT NULL, hits integer NOT NULL
);
CREATE TABLE sessions (token_hash text PRIMARY KEY, user_id uuid NOT NULL, expires_at timestamptz NOT NULL);
CREATE INDEX sessions_expiry ON sessions(expires_at);
