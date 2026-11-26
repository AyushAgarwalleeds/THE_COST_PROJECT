import { test } from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import {
  localCreate,
  localBatch,
  localPost,
  archive,
} from "../src/storage/local.ts";
import { previewImport } from "../src/domain/imports.ts";
import { csvRows, encodeCsv } from "../src/domain/csv.ts";
import { reports } from "../src/domain/index.ts";
import { matches } from "../src/domain/bank.ts";
test("Mapped opening journals reconcile to source totals and reimport without duplicate postings", async () => {
  const book = await localCreate({ name: "Migration", stateCode: "07" }),
    src =
      'ref,day,narration,dr,cr,value\r\nA,2026-04-01,"Capital, first tranche",1010,3000,150.25\r\nB,2026-04-01,Equipment,1300,3000,800.75';
  const map = {
    reference: "ref",
    date: "day",
    description: "narration",
    debit_account: "dr",
    credit_account: "cr",
    amount: "value",
  };
  const p = await previewImport(book, "journal", src, map, "2026-04-02");
  assert.equal(p.credit, 95100);
  assert.equal(p.debit, p.credit);
  assert.equal(p.existing, 0);
  const imported = await localBatch(book.company.id, p.commands);
  const r = reports(imported);
  assert.equal(r.assets, 95100);
  assert.equal(r.equity, 95100);
  assert.equal(
    (await previewImport(imported, "journal", src, map, "2026-04-02")).existing,
    2,
  );
  await localBatch(book.company.id, p.commands);
  assert.equal((await archive(book.company.id)).audit.length, 2);
  await assert.rejects(
    previewImport(
      imported,
      "journal",
      src.replace("150.25", "151.25"),
      map,
      "2026-04-02",
    ),
    /different/,
  );
  const cmds = p.commands.map((c, i) => ({
    ...c,
    id: "new" + i,
    date: i ? "bad" : "2026-04-01",
  }));
  await assert.rejects(localBatch(book.company.id, cmds));
  assert.equal((await archive(book.company.id)).book.journals.length, 2);
});
test("Bank statement dry run, exact matching and audited unmatch before reversal", async () => {
  let b = await localCreate({ name: "Reconciliation", stateCode: "27" });
  const id = b.company.id,
    date = "2026-04-02";
  b = await localPost(id, {
    id: "cash",
    type: "journal",
    kind: "journal",
    date,
    memo: "Deposit",
    lines: [
      { account: "1010", debit: 10000, credit: 0 },
      { account: "3000", debit: 0, credit: 10000 },
    ],
  });
  const text =
    "reference,date,description,money_in,money_out\nR1,2026-04-02,Deposit,100,0\nR2,2026-04-02,Fees,0,10";
  const p = await previewImport(b, "bank", text, {}, date);
  assert.equal(p.credit, 10000);
  assert.equal(p.debit, 1000);
  b = await localBatch(id, p.commands);
  const match = {
    type: "match",
    id: "m",
    date,
    reference: "R1",
    journalId: "cash",
  } as const;
  await assert.rejects(localPost(id, { ...match, reference: "R2" }), /differ/);
  b = await localPost(id, match);
  assert.equal(matches(b).get("R1"), "cash");
  assert.equal(b.journals.length, 1);
  const rev = {
    type: "reverse",
    id: "reverse",
    date,
    reason: "Correction",
    journalId: "cash",
  } as const;
  await assert.rejects(localPost(id, rev), /reconciliation/);
  await localPost(id, {
    type: "unmatch",
    id: "um",
    date,
    reference: "R1",
    reason: "Wrong posting",
  });
  b = await localPost(id, rev);
  assert.equal(reports(b).cash, 0);
});
test("CSV preserves quoted text, rejects broken records and neutralises formula exports", () => {
  assert.deepEqual(csvRows('a,b\n"one, two","x""y"').rows, [
    ["one, two", 'x"y'],
  ]);
  assert.throws(() => csvRows('a,b\n1,"unfinished'));
  assert.throws(() => csvRows("a,b\n1,2,3"));
  assert.equal(encodeCsv([["=SUM(1)", 23]]), '"\'=SUM(1)","23"');
});
