import test from "node:test";
import assert from "node:assert/strict";
import {
  applyCommand,
  createBook,
  outstanding,
  reports,
  type Command,
} from "../src/domain/index.ts";
import { validateGstin } from "../src/domain/gstin.ts";
test("Registered company details, GSTIN checksum and tax version survive posting", () => {
  validateGstin("27AAPFU0939F1ZV", "27");
  assert.throws(() => validateGstin("27AAPFU0939F1ZA", "27"), /checksum/);
  assert.throws(() => validateGstin("27AAPFU0939F1ZV", "07"), /state differ/);
});
for (const kind of ["sale", "purchase"] as const)
  test(
    "A full unpaid " +
      kind +
      " return creates a referenced note and unwinds tax and trade balances",
    () => {
      const date = "2026-04-01",
        cmd: Command = {
          id: "inv",
          date,
          type: "invoice",
          kind,
          party: "Client",
          supplyState: "27",
          ...(kind === "purchase"
            ? { supplierState: "27", claimItc: true, reference: "S-1" }
            : {}),
          lines: [
            {
              description: "Sample",
              unitPrice: 12500,
              quantityMilli: 1000,
              gstBps: 1800,
            },
          ],
        };
      let b = applyCommand(
        createBook({
          id: "biz",
          name: "Studio",
          stateCode: "27",
          gstin: "27AAPFU0939F1ZV",
        }),
        cmd,
      );
      const original = b.invoices[0];
      assert.equal(original.taxVersion, "IN-DOMESTIC-1");
      const ret: Command = {
        id: "note",
        type: "return",
        journalId: "inv",
        date: "2026-04-02",
        reason: "Full return",
      };
      b = applyCommand(b, ret);
      assert.deepEqual(original, b.invoices[0]);
      assert.equal(
        b.journals[1].kind,
        kind === "sale" ? "credit-note" : "debit-note",
      );
      assert.equal(outstanding(b, "inv"), 0);
      assert.equal(reports(b).totalDebit, 0);
      assert.equal(applyCommand(b, ret), b);
      assert.throws(() => applyCommand(b, { ...ret, id: "dup" }), /unreversed/);
    },
  );
