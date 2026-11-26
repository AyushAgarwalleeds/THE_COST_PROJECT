import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { legacyPreview } from "../src/domain/legacy.ts";
import { createBook, applyCommand, reports } from "../src/domain/index.ts";
const text = await readFile(
  new URL("./fixtures/free-gst-1.10.86.json", import.meta.url),
  "utf8",
);
test("Pinned upstream calculator fixture migrates and reconciles to the paisa", async () => {
  const book = createBook({
      id: "migrate",
      name: "Synthetic Studio",
      stateCode: "27",
    }),
    p = await legacyPreview(book, text);
  assert.equal(p.total, 354000);
  assert.equal(p.tax, 54000);
  assert.deepEqual(p.omitted, ["clients (1)"]);
  const b = applyCommand(book, p.commands[0]);
  assert.equal(b.invoices[0].reference, "SYN-001");
  assert.equal(reports(b).receivables, 354000);
  assert.equal(reports(b).profit, 300000);
  assert.equal((await legacyPreview(b, text)).existing, 1);
  const changed = JSON.parse(text);
  changed.bills[0].totalAmount += 0.01;
  await assert.rejects(
    legacyPreview(book, JSON.stringify(changed)),
    /reconcile/,
  );
  await assert.rejects(
    legacyPreview(
      createBook({ id: "other", name: "Other", stateCode: "27" }),
      text,
    ),
    /match this company/,
  );
});
