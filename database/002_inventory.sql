SET LOCAL search_path TO cost,pg_catalog;
CREATE TABLE items (
  company_id uuid NOT NULL REFERENCES companies, sku text NOT NULL, name text NOT NULL, unit text NOT NULL,
  category text NOT NULL CHECK(category IN ('material','finished')), PRIMARY KEY(company_id,sku)
);
CREATE TABLE stock_movements (
  company_id uuid NOT NULL, operation_id text NOT NULL, line_no integer NOT NULL, sku text NOT NULL, posted_on date NOT NULL,
  quantity_milli bigint NOT NULL CHECK(quantity_milli<>0), value_paise bigint NOT NULL,
  PRIMARY KEY(company_id,operation_id,line_no), FOREIGN KEY(company_id,operation_id) REFERENCES journals,
  FOREIGN KEY(company_id,sku) REFERENCES items
);
CREATE INDEX movement_by_item ON stock_movements(company_id,sku,posted_on);
CREATE TABLE recipes (
  company_id uuid NOT NULL, id text NOT NULL, output_sku text NOT NULL, PRIMARY KEY(company_id,id),
  FOREIGN KEY(company_id,id) REFERENCES events(company_id,operation_id), FOREIGN KEY(company_id,output_sku) REFERENCES items
);
CREATE TABLE recipe_materials (
  company_id uuid NOT NULL, recipe_id text NOT NULL, sku text NOT NULL, qty_per_unit_milli bigint NOT NULL CHECK(qty_per_unit_milli>0),
  PRIMARY KEY(company_id,recipe_id,sku), FOREIGN KEY(company_id,recipe_id) REFERENCES recipes, FOREIGN KEY(company_id,sku) REFERENCES items
);
