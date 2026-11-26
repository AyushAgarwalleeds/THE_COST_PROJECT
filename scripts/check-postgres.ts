import pg from "pg";
import assert from "node:assert/strict";
import { service } from "../src/server/service.ts";
import { reports, type Book, type Command } from "../src/domain/index.ts";
const url = process.env.COST_TEST_DATABASE_URL;
if (!url || !new URL(url).pathname.endsWith("/cost_test"))
  throw Error(
    "Use a dedicated cost_test database for this synthetic integration run.",
  );
const pool = new pg.Pool({ connectionString: url, max: 12 }),
  owner = crypto.randomUUID();
async function run(op: string, body: unknown) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("SET LOCAL search_path TO cost,pg_catalog");
    const result = await service(c, owner, op, body);
    await c.query("COMMIT");
    return result;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
try {
  const b = (await run("create", {
    name: "Synthetic concurrency " + owner,
    stateCode: "27",
  })) as Book;
  const make = (id: string): Command => ({
    id,
    type: "invoice",
    kind: "sale",
    date: "2026-04-01",
    party: "Synthetic customer",
    supplyState: "27",
    lines: [
      {
        description: "Service",
        quantityMilli: 1000,
        unitPrice: 10000,
        gstBps: 1800,
      },
    ],
  });
  const ids = Array.from({ length: 16 }, (_, i) => "order-" + i);
  await Promise.all(
    [...ids, ...ids].map((id) =>
      run("post", { id: b.company.id, command: make(id) }),
    ),
  );
  const result = (await run("book", { id: b.company.id })) as Book,
    r = reports(result);
  assert.equal(result.invoices.length, ids.length);
  assert.equal(new Set(result.invoices.map((i) => i.number)).size, ids.length);
  assert.equal(r.receivables, ids.length * 11800);
  assert.equal(r.totalDebit, r.totalCredit);
  console.log(
    "Passed 32 concurrent native PostgreSQL requests, 16 unique invoices, balanced postings.",
  );
} finally {
  await pool.end();
}
