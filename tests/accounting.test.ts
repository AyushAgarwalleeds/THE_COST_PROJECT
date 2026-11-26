import test from "node:test";
import assert from "node:assert/strict";
import {
  createBook,
  applyCommand,
  calculateInvoice,
  outstanding,
  reports,
  restoreBook,
  type Book,
  type Command,
} from "../src/domain/index.ts";
import { monthRange } from "../src/domain/period.ts";
const empty = () =>
  createBook({ id: "company", name: "Studio", stateCode: "27" });
const line = {
  description: "Design work",
  quantityMilli: 1000,
  unitPrice: 10000000,
  gstBps: 1800,
};
const sale = (
  key = "sale1",
  extras: Partial<Extract<Command, { type: "invoice" }>> = {},
): Command => ({
  type: "invoice",
  id: key,
  date: "2026-04-01",
  kind: "sale",
  party: "Buyer",
  supplyState: "27",
  lines: [line],
  ...extras,
});
const settle = (
  amount: number,
  allocations: { invoiceId: string; amount: number }[],
  overrides: Partial<Extract<Command, { type: "settlement" }>> = {},
): Command => ({
  id: "pay",
  type: "settlement",
  kind: "receipt",
  party: "Buyer",
  date: "2026-04-04",
  channel: "bank",
  amount,
  allocations,
  ...overrides,
});
function check(book: Book) {
  const r = reports(book);
  assert.equal(r.totalDebit, r.totalCredit);
  assert.equal(r.assets, r.liabilities + r.equity);
  for (const j of book.journals)
    assert.equal(
      j.lines.reduce((n, l) => n + l.debit - l.credit, 0),
      0,
    );
  return r;
}
test("Intrastate sale maps CGST and SGST to separate output liabilities", () => {
  const b = applyCommand(empty(), sale());
  assert.deepEqual(
    b.journals[0].lines.map((l) => [l.account, l.debit, l.credit]),
    [
      ["1100", 11800000, 0],
      ["4000", 0, 10000000],
      ["2101", 0, 900000],
      ["2102", 0, 900000],
    ],
  );
  assert.equal(check(b).profit, 10000000);
});
test("Interstate sale posts full IGST", () => {
  const b = applyCommand(empty(), sale("sale", { supplyState: "07" }));
  assert.equal(b.invoices[0].igst, 1800000);
  check(b);
});
test("Inclusive, exclusive, discount, multiple GST rates and delivery line reconcile", () => {
  const p = calculateInvoice(
    [
      { ...line, unitPrice: 11800, inclusive: true },
      { ...line, unitPrice: 10000, discount: 1000, gstBps: 500 },
      { ...line, description: "Delivery", unitPrice: 1000, gstBps: 0 },
    ],
    "27",
    "27",
  );
  assert.equal(p.taxable, 20000);
  assert.equal(p.total, 22250);
  assert.equal(p.cgst + p.sgst, 2250);
});
test("Decimal quantity and residual paise reconcile without floating point", () => {
  const p = calculateInvoice(
    [{ ...line, quantityMilli: 1500, unitPrice: 101, gstBps: 1800 }],
    "27",
    "27",
  );
  assert.equal(p.taxable, 152);
  assert.equal(p.cgst + p.sgst, 27);
  assert.equal(p.total, 179);
});
test("Purchase eligibility is explicit and affects expense and input credit", () => {
  for (const claimItc of [true, false]) {
    const b = applyCommand(
      empty(),
      sale("bill", {
        kind: "purchase",
        supplierState: "27",
        reference: "S-1",
        claimItc,
      }),
    );
    const r = check(b);
    assert.equal(r.payables, 11800000);
    assert.equal(r.expenses, claimItc ? 10000000 : 11800000);
    assert.equal(
      r.trialBalance.find((a) => a.code === "1201")!.debit,
      claimItc ? 900000 : 0,
    );
  }
});
test("One partial receipt allocates across two invoices and preserves residual", () => {
  let b = applyCommand(applyCommand(empty(), sale()), sale("sale2"));
  b = applyCommand(
    b,
    settle(11000000, [
      { invoiceId: "sale1", amount: 6000000 },
      { invoiceId: "sale2", amount: 5000000 },
    ]),
  );
  assert.equal(outstanding(b, "sale1"), 5800000);
  assert.equal(outstanding(b, "sale2"), 6800000);
  assert.equal(check(b).cash, 11000000);
});
test("Overpayment and supplier advance use separate control accounts", () => {
  let b = applyCommand(empty(), sale());
  b = applyCommand(
    b,
    settle(12000000, [{ invoiceId: "sale1", amount: 11800000 }]),
  );
  b = applyCommand(
    b,
    settle(10000, [], { id: "advance", kind: "payment", party: "Supplier" }),
  );
  const r = check(b);
  assert.equal(r.receivables, 0);
  assert.equal(r.trialBalance.find((a) => a.code === "2010")!.credit, 200000);
  assert.equal(r.trialBalance.find((a) => a.code === "1110")!.debit, 10000);
});
test("Reversals preserve the original and require payment reversal first", () => {
  let b = applyCommand(
    applyCommand(empty(), sale()),
    settle(200, [{ invoiceId: "sale1", amount: 200 }]),
  );
  const rev = (journalId: string, id: string): Command => ({
    id,
    date: "2026-04-08",
    type: "reverse",
    journalId,
    reason: "Correction",
  });
  assert.throws(() => applyCommand(b, rev("sale1", "r1")), /payments first/);
  b = applyCommand(b, rev("pay", "r2"));
  b = applyCommand(b, rev("sale1", "r1"));
  assert.equal(check(b).profit, 0);
  assert.equal(outstanding(b, "sale1", "2026-04-01"), 11800000);
  assert.equal(b.journals.length, 4);
});
test("Period lock, replay, conflicting IDs and register integrity", () => {
  const s = sale(),
    b = applyCommand(empty(), s),
    locked = applyCommand(b, {
      id: "lock",
      type: "lock",
      date: "2026-04-30",
      reason: "Close April",
    });
  assert.equal(applyCommand(locked, s), locked);
  assert.throws(() => applyCommand(locked, sale("another")), /locked/);
  assert.throws(
    () => applyCommand(b, sale("sale1", { party: "Someone else" })),
    /different/,
  );
  assert.deepEqual(
    restoreBook({ version: 1, company: b.company, commands: b.commands }),
    b,
  );
  assert.throws(() => restoreBook({ ...b }), /unrecognised/);
  check(locked);
});
test("Opening balance, accrual, loan repayment, equipment and depreciation", () => {
  let b = empty();
  const journal = (
    id: string,
    d: string,
    c: string,
    v: number,
    kind: "journal" | "opening" = "journal",
  ) => {
    b = applyCommand(b, {
      type: "journal",
      kind,
      id,
      date: "2026-04-01",
      memo: id,
      lines: [
        { account: d, debit: v, credit: 0 },
        { account: c, debit: 0, credit: v },
      ],
    });
    check(b);
  };
  journal("opening", "1010", "3000", 50000, "opening");
  journal("expense", "5100", "2020", 1000);
  journal("loan", "1010", "2200", 12000);
  journal("repay", "2200", "1010", 2000);
  journal("equipment", "1300", "1010", 20000);
  journal("depreciate", "5120", "1310", 500);
  assert.equal(reports(b).profit, -1500);
  assert.equal(reports(b).cash, 40000);
});
test("Unbalanced, unsafe monetary inputs, control journals, bad dates and duplicate purchases fail atomically", () => {
  const b = empty();
  assert.throws(() => applyCommand(b, sale("bad", { date: "2026-02-30" })));
  assert.throws(() =>
    applyCommand(b, sale("bad", { lines: [{ ...line, unitPrice: 0.1 }] })),
  );
  const j: Command = {
    type: "journal",
    kind: "journal",
    id: "j",
    date: "2026-03-31",
    memo: "test",
    lines: [
      { account: "1100", debit: 1, credit: 0 },
      { account: "3000", credit: 1, debit: 0 },
    ],
  };
  assert.throws(() => applyCommand(b, j), /document/);
  assert.deepEqual(b.journals, []);
  const bill = sale("bill1", {
    kind: "purchase",
    supplierState: "27",
    reference: "B1",
  });
  const posted = applyCommand(b, bill);
  assert.throws(
    () => applyCommand(posted, { ...bill, id: "bill2" }),
    /Duplicate reference/,
  );
});
test("Month boundaries include leap day and financial year periods separate earnings", () => {
  assert.deepEqual(monthRange(2024, 2), {
    from: "2024-02-01",
    to: "2024-02-29",
  });
  let b = applyCommand(empty(), sale("march", { date: "2026-03-31" }));
  b = applyCommand(b, sale());
  assert.equal(reports(b, "2027-03-31", "2026-04-01").profit, 10000000);
  assert.equal(check(b).equity, 20000000);
});
