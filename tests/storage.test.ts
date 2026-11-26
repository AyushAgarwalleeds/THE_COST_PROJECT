import test from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import {
  localCreate,
  localList,
  archive,
  localPost,
  localRestore,
  sampleBook,
  draft,
} from "../src/storage/local.ts";
import { seal, unseal } from "../src/storage/backup.ts";
import type { Command } from "../src/domain/index.ts";
test("Independent device companies, parallel writes, duplicate retries and rollback", async () => {
  const a = await localCreate({ name: "A", stateCode: "27" }),
    b = await localCreate({ name: "B", stateCode: "07" });
  const make = (id: string): Command => ({
    id,
    date: "2026-04-01",
    type: "invoice",
    kind: "sale",
    party: "Client",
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
  await Promise.all([
    localPost(a.company.id, make("one")),
    localPost(a.company.id, make("two")),
    localPost(a.company.id, make("one")),
  ]);
  await assert.rejects(
    localPost(a.company.id, { ...make("three"), date: "bad" }),
  );
  const stored = await archive(a.company.id);
  assert.equal(stored.book.invoices.length, 2);
  assert.equal(stored.audit.length, 2);
  assert.deepEqual(
    stored.book.invoices.map((i) => i.number),
    ["INV-00001", "INV-00002"],
  );
  assert.equal((await archive(b.company.id)).book.invoices.length, 0);
});
test("Authenticated portable backup rejects corruption, wrong passwords and overwrites", async () => {
  const b = await sampleBook();
  assert.ok((await localList()).find((c) => c.id === b.company.id)?.demo);
  const original = await archive(b.company.id),
    file = await seal(original, "independent passphrase");
  const restored = await unseal(file, "independent passphrase");
  assert.deepEqual(restored.book, b);
  await assert.rejects(localRestore(restored), /already exists/);
  await assert.rejects(unseal(file, "incorrect passphrase"), /authentication/);
  const damaged = new Uint8Array(await file.arrayBuffer());
  damaged[damaged.length - 1] ^= 1;
  await assert.rejects(
    unseal(new Blob([damaged]), "independent passphrase"),
    /authentication/,
  );
  await assert.rejects(seal(original, "tiny"), /passphrase/);
  assert.equal((await sampleBook()).commands.length, b.commands.length);
  const copy = structuredClone(restored);
  copy.book.company.id = crypto.randomUUID();
  assert.deepEqual(await localRestore(copy), copy.book);
});
test("Drafts persist independently and can be cleared after posting", async () => {
  await draft("c/sale", { party: "A" });
  assert.deepEqual(await draft("c/sale"), { party: "A" });
  await draft("c/sale", null);
  assert.equal(await draft("c/sale"), undefined);
});
