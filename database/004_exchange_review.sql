SET LOCAL search_path TO cost,pg_catalog;
CREATE TABLE balance_consents (
 exchange_id uuid NOT NULL REFERENCES exchanges, company_id uuid NOT NULL REFERENCES companies,
 PRIMARY KEY(exchange_id,company_id)
);
