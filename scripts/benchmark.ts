import { readFile, writeFile } from "node:fs/promises";
import { cpus, totalmem } from "node:os";
import { PGlite } from "@electric-sql/pglite";
import { service } from "../src/server/service.ts";
import { applyCommand, createBook, reports } from "../src/domain/index.ts";
const round = (n: number) => Math.round(n * 100) / 100;
const companyA = crypto.randomUUID(),
  companyB = crypto.randomUUID(),
  user = crypto.randomUUID();
const db = new PGlite(),
  begin = performance.now();
let timings: Record<string, number> = {};
try {
  for (const name of [
    "001_books",
    "002_inventory",
    "003_reconciliation",
    "004_exchange_review",
  ])
    await db.transaction(async (tx) => {
      await tx.exec(
        await readFile(
          new URL("../database/" + name + ".sql", import.meta.url),
          "utf8",
        ),
      );
    });
  await db.exec("SET search_path TO cost,pg_catalog");
  for (const id of [companyA, companyB]) {
    await db.query(
      "INSERT INTO companies VALUES ($1,'Benchmark','27',100000,'{}')",
      [id],
    );
    await db.query("INSERT INTO memberships VALUES ($1,$2,'owner',null)", [
      id,
      user,
    ]);
    await db.query(
      "INSERT INTO accounts VALUES ($1,'1100','Receivables','asset'),($1,'4000','Revenue','income')",
      [id],
    );
  }
  await db.exec(
    "CREATE TEMP TABLE bench_parties AS SELECT n, 'Synthetic party '||n AS name FROM generate_series(1,10000) n; CREATE UNIQUE INDEX ON bench_parties(n)",
  );
  await db.query(
    "INSERT INTO items SELECT CASE WHEN n%2=0 THEN $1::uuid ELSE $2::uuid END,'SKU-'||n,'Item '||n,'pcs','material' FROM generate_series(1,50000) n",
    [companyA, companyB],
  );
  for (let start = 1; start <= 100000; start += 1000) {
    await db.transaction(async (tx) => {
      await tx.query(
        "CREATE TEMP TABLE seed ON COMMIT DROP AS SELECT g.n, CASE WHEN g.n%2=0 THEN $1::uuid ELSE $2::uuid END AS cid,'i-'||g.n AS id,'INV-'||lpad(g.n::text,6,'0') AS number,p.name FROM generate_series($3::int,$4::int) AS g(n) JOIN bench_parties p ON p.n=1+((g.n-1)%10000)",
        [companyA, companyB, start, start + 999],
      );
      await tx.query(
        "INSERT INTO events(company_id,revision,operation_id,actor,payload) SELECT cid,n,id,$1,'{}' FROM seed",
        [user],
      );
      await tx.exec(
        "INSERT INTO journals SELECT cid,id,'2026-04-01','sale',number,NULL FROM seed; INSERT INTO invoices SELECT cid,id,number,name,5000,'{}' FROM seed; INSERT INTO journal_lines SELECT cid,id,k,CASE WHEN k<=5 THEN '1100' ELSE '4000' END,CASE WHEN k<=5 THEN 1000 ELSE 0 END,CASE WHEN k>5 THEN 1000 ELSE 0 END FROM seed CROSS JOIN generate_series(1,10) k",
      );
    });
  }
  timings.fixtureBuildSeconds = round((performance.now() - begin) / 1000);
  const registerMs: number[] = [];
  for (let i = 0; i < 20; i++) {
    const start = performance.now(),
      page = await db.transaction((tx) =>
        service(tx, user, "register", {
          id: companyA,
          kind: "sale",
          offset: i * 40,
          revision: 100000,
          search: "",
        }),
      );
    if (!Array.isArray(page) || page.length !== 41)
      throw Error("Register count mismatch");
    registerMs.push(performance.now() - start);
  }
  const sorted = registerMs.sort((a, b) => a - b);
  timings.registerMedianMs = round(sorted[10]);
  timings.registerP95Ms = round(sorted[18]);
  const t = performance.now(),
    result = await db.query<{ lines: number; debits: string; credits: string }>(
      "SELECT count(*)::int AS lines,sum(debit)::text AS debits,sum(credit)::text AS credits FROM journal_lines",
    );
  if (
    result.rows[0].lines !== 1000000 ||
    result.rows[0].debits !== result.rows[0].credits
  )
    throw Error("Fixture is unbalanced");
  timings.millionLineAggregateMs = round(performance.now() - t);
  let book = createBook({
    id: "benchmark",
    name: "Projection benchmark",
    stateCode: "27",
  });
  const posting: number[] = [];
  for (let i = 0; i < 1000; i++) {
    const ts = performance.now();
    book = applyCommand(book, {
      type: "invoice",
      kind: "sale",
      id: "invoice-" + i,
      date: "2026-04-01",
      party: "Benchmark buyer",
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
    posting.push(performance.now() - ts);
  }
  const snapshot = performance.now();
  reports(book);
  timings.thousandInvoiceReportMs = round(performance.now() - snapshot);
  timings.thousandthInvoicePostingMs = round(posting.at(-1)!);
  const report = {
    date: new Date().toISOString(),
    node: process.version,
    cpu: cpus()[0].model,
    memoryGiB: round(totalmem() / 1024 ** 3),
    engine: "PGlite in-memory PostgreSQL, single process",
    fixture: {
      companies: 2,
      distinctPartyNames: 10000,
      items: 50000,
      invoices: 100000,
      journalLines: 1000000,
    },
    checks: result.rows[0],
    timings,
    scope:
      "SQL fixture and the actual permissioned register query. The independent 1,000-invoice test exercises the domain projection. Fixtures bypass normal document posting, and this run makes no multi-user or million-line application latency claim.",
  };
  await writeFile(
    "docs/benchmark.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await db.close();
}
