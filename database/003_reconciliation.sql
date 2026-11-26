SET LOCAL search_path TO cost,pg_catalog;
CREATE TABLE bank_rows (
  company_id uuid NOT NULL, reference text NOT NULL, operation_id text NOT NULL, value_date date NOT NULL,
  description text NOT NULL, money_in bigint NOT NULL CHECK(money_in>=0), money_out bigint NOT NULL CHECK(money_out>=0),
  CHECK((money_in>0)<>(money_out>0)), PRIMARY KEY(company_id,reference),
  FOREIGN KEY(company_id,operation_id) REFERENCES events(company_id,operation_id)
);
CREATE TABLE bank_matches (
  company_id uuid NOT NULL, reference text NOT NULL, journal_id text NOT NULL,
  PRIMARY KEY(company_id,reference), UNIQUE(company_id,journal_id),
  FOREIGN KEY(company_id,reference) REFERENCES bank_rows, FOREIGN KEY(company_id,journal_id) REFERENCES journals
);
CREATE FUNCTION check_journal_balance() RETURNS trigger LANGUAGE plpgsql SET search_path=cost,pg_catalog AS $$
DECLARE target_id text; n bigint; net numeric;
BEGIN
  IF TG_TABLE_NAME = 'journals' THEN target_id := NEW.id; ELSE target_id := NEW.journal_id; END IF;
  SELECT count(*),coalesce(sum(debit-credit),0) INTO n,net FROM journal_lines
    WHERE company_id=NEW.company_id AND journal_id=target_id;
  IF n < 2 OR net <> 0 THEN RAISE EXCEPTION 'Journal must have at least two lines and balance'; END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER journal_balanced AFTER INSERT ON journals
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_journal_balance();
CREATE CONSTRAINT TRIGGER journal_lines_balanced AFTER INSERT ON journal_lines
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_journal_balance();
