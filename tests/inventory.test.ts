import test from "node:test";
import assert from "node:assert/strict";
import {
  applyCommand,
  createBook,
  reports,
  restoreBook,
  type Command,
} from "../src/domain/index.ts";
import { stockBalance } from "../src/domain/stock.ts";
test("Two material receipts, moving-average production, sale, controlled reversals and replay reconcile", () => {
  let b = createBook({ id: "works", name: "Factory", stateCode: "27" });
  const put = (c: Command) => {
    b = applyCommand(b, c);
    const r = reports(b);
    assert.equal(r.totalDebit, r.totalCredit);
    assert.equal(r.assets, r.liabilities + r.equity);
  };
  const date = "2026-06-04";
  put({
    id: "raw",
    date,
    type: "item",
    sku: "MAT",
    category: "material",
    name: "Steel",
    unit: "kg",
  });
  put({
    id: "finished",
    date,
    type: "item",
    sku: "CAB",
    category: "finished",
    name: "Cabinet",
    unit: "pcs",
  });
  for (const [i, price] of [10000, 20000].entries())
    put({
      id: "p" + i,
      date,
      type: "invoice",
      kind: "purchase",
      party: "Supply",
      reference: "S" + i,
      supplierState: "27",
      supplyState: "27",
      claimItc: true,
      lines: [
        {
          sku: "MAT",
          description: "Steel",
          quantityMilli: 10000,
          unitPrice: price,
          gstBps: 1800,
        },
      ],
    });
  assert.equal(stockBalance(b.movements!, "MAT").value, 300000);
  assert.equal(reports(b).expenses, 0);
  put({
    id: "recipe",
    date,
    type: "bom",
    output: "CAB",
    components: [{ sku: "MAT", quantityMilli: 2500 }],
  });
  put({
    id: "run",
    date,
    type: "produce",
    bomId: "recipe",
    reference: "WO-11",
    quantityMilli: 2000,
  });
  assert.equal(stockBalance(b.movements!, "MAT").value, 225000);
  assert.equal(stockBalance(b.movements!, "CAB").value, 75000);
  const s: Command = {
    id: "sale",
    date,
    type: "invoice",
    kind: "sale",
    party: "Shop",
    supplyState: "07",
    lines: [
      {
        sku: "CAB",
        description: "Cabinet",
        quantityMilli: 1000,
        unitPrice: 100000,
        gstBps: 1800,
      },
    ],
  };
  put(s);
  assert.equal(reports(b).expenses, 37500);
  assert.equal(reports(b).profit, 62500);
  assert.throws(
    () =>
      applyCommand(b, {
        ...s,
        id: "too-many",
        lines: [{ ...s.lines[0], quantityMilli: 2000 }],
      }),
    /Insufficient/,
  );
  const rev = (journalId: string): Command => ({
    id: "reverse-" + journalId,
    date,
    type: "reverse",
    journalId,
    reason: "Correction",
  });
  assert.throws(() => applyCommand(b, rev("run")), /later stock/);
  put(rev("sale"));
  put(rev("run"));
  assert.equal(stockBalance(b.movements!, "CAB").quantity, 0);
  assert.equal(stockBalance(b.movements!, "MAT").value, 300000);
  assert.deepEqual(
    restoreBook({ version: 1, company: b.company, commands: b.commands }),
    b,
  );
});
