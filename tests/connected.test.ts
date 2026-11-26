import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { handle, type Transaction } from "../src/server/http.ts";
import { reports, type Book } from "../src/domain/index.ts";
const origin = "https://cost.test",
  config = { origin, auth: "https://identity.test", key: "test-public-key" };
test("Two company owners and an expiring reviewer use the HTTP boundary and a PostgreSQL transaction", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const transaction: Transaction = (job) =>
    db.transaction(async (tx) => {
      await tx.exec("SET LOCAL search_path TO cost,pg_catalog");
      return job(tx);
    });
  await db.transaction((tx) =>
    tx.exec(awaitSql + stockSql + bankSql + reviewSql),
  );
  const people = new Map(
    ["a@local", "b@local", "review@local"].map((email) => [
      email,
      crypto.randomUUID(),
    ]),
  );
  const provider: typeof fetch = async (_url, init) => {
    const { email, password } = JSON.parse(String(init?.body));
    const id = people.get(email);
    return id && password === "test-password"
      ? Response.json({
          user: { id, email_confirmed_at: new Date().toISOString() },
          access_token: "test-only",
          expires_in: 3600,
        })
      : new Response(null, { status: 401 });
  };
  async function call(
    op: string,
    body?: unknown,
    cookie = "",
    reqOrigin = origin,
  ) {
    return handle(
      new Request(origin + "/api/v1/" + op, {
        method: body === undefined ? "GET" : "POST",
        headers: {
          origin: reqOrigin,
          "content-type": "application/json",
          cookie,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      op,
      config,
      transaction,
      provider,
    );
  }
  const ok = async (op: string, payload?: unknown, cookie = "") => {
    const r = await call(op, payload, cookie);
    const data = await r.json();
    assert.equal(r.status, 200, op + ": " + JSON.stringify(data));
    return data;
  };
  const login = async (email: string) => {
    const r = await call("login", { email, password: "test-password" });
    assert.equal(r.status, 200);
    assert.match(r.headers.get("set-cookie") || "", /HttpOnly/);
    return r.headers.get("set-cookie")!.split(";")[0];
  };
  const a = await login("a@local"),
    b = await login("b@local"),
    review = await login("review@local");
  const seller = (await ok("create", { name: "Seller", stateCode: "27" }, a))
      .company,
    buyer = (await ok("create", { name: "Buyer", stateCode: "07" }, b)).company;
  await t.test("Tenant isolation and origin validation", async () => {
    assert.equal((await call("book", { id: seller.id }, b)).status, 403);
    assert.equal((await call("books")).status, 401);
    assert.equal(
      (
        await call(
          "create",
          { name: "X", stateCode: "07" },
          a,
          "https://other.test",
        )
      ).status,
      403,
    );
    assert.equal((await ok("books", undefined, b)).length, 1);
  });
  const createSale = async (id: string) =>
    ok(
      "post",
      {
        id: seller.id,
        command: {
          type: "invoice",
          id,
          date: "2026-04-05",
          kind: "sale",
          party: "Buyer",
          supplyState: "07",
          lines: [
            {
              description: "Installation",
              quantityMilli: 1000,
              unitPrice: 10000000,
              gstBps: 1800,
            },
          ],
        },
      },
      a,
    );
  await createSale("doc1");
  await createSale("doc1");
  await t.test(
    "Sending needs recipient consent; accepting posts exactly once",
    async () => {
      const send = { id: seller.id, partner: buyer.id, invoiceId: "doc1" };
      assert.equal((await call("send", send, a)).status, 422);
      await ok("allow", { id: buyer.id, partner: seller.id }, b);
      await ok("send", send, a);
      await ok("send", send, a);
      const inbox = await ok("exchange", { id: buyer.id }, b);
      assert.equal(inbox.length, 1);
      const item = inbox[0];
      assert.equal(item.snapshot.invoice.total, 11800000);
      assert.equal(item.digest.length, 64);
      assert.equal((await ok("book", { id: buyer.id }, b)).invoices.length, 0);
      const accept = {
        id: buyer.id,
        exchangeId: item.id,
        decision: "accept",
        claimItc: true,
      };
      assert.equal((await call("decide", accept, a)).status, 403);
      await ok("decide", accept, b);
      await ok("decide", accept, b);
      const book: Book = await ok("book", { id: buyer.id }, b),
        r = reports(book);
      assert.equal(book.invoices.length, 1);
      assert.equal(r.payables, 11800000);
      assert.equal(r.expenses, 10000000);
      assert.equal(
        r.trialBalance.find((a) => a.code === "1203")!.debit,
        1800000,
      );
      assert.equal(r.totalDebit, r.totalCredit);
      assert.equal(
        (await ok("exchange", { id: seller.id }, a))[0].status,
        "accepted",
      );
      const inspect = { id: buyer.id, exchangeId: item.id };
      assert.equal((await ok("balances", inspect, b)).shared, false);
      await ok("consent", { ...inspect, allow: true }, b);
      assert.equal((await ok("balances", inspect, b)).shared, false);
      await ok(
        "consent",
        { id: seller.id, exchangeId: item.id, allow: true },
        a,
      );
      assert.deepEqual(await ok("balances", inspect, b), {
        shared: true,
        seller: 11800000,
        buyer: 11800000,
      });
      await ok("consent", { ...inspect, allow: false }, b);
      assert.equal((await ok("balances", inspect, b)).shared, false);
    },
  );
  await t.test(
    "Rejection is recorded and leaves buyer ledger intact",
    async () => {
      await createSale("doc2");
      await ok(
        "send",
        { id: seller.id, partner: buyer.id, invoiceId: "doc2" },
        a,
      );
      const item = (await ok("exchange", { id: buyer.id }, b)).find(
        (e: { invoice_id: string }) => e.invoice_id === "doc2",
      );
      await ok(
        "decide",
        {
          id: buyer.id,
          exchangeId: item.id,
          decision: "reject",
          reason: "Duplicate order",
        },
        b,
      );
      assert.equal((await ok("book", { id: buyer.id }, b)).invoices.length, 1);
    },
  );
  await t.test(
    "Review access is explicit, expires and can be revoked",
    async () => {
      const userId = people.get("review@local")!,
        grant = {
          id: buyer.id,
          userId,
          role: "reviewer",
          expiry: "2099-04-01",
        };
      await ok("grant", grant, b);
      assert.equal((await ok("books", undefined, review)).length, 1);
      await ok(
        "review",
        { id: buyer.id, note: "Check supporting document" },
        review,
      );
      assert.equal(
        (await call("archive", { id: buyer.id }, review)).status,
        403,
      );
      assert.equal(
        (await call("post", { id: buyer.id, command: {} }, review)).status,
        403,
      );
      assert.equal(
        (await call("grant", { ...grant, role: "owner" }, review)).status,
        403,
      );
      await transaction((tx) =>
        tx.query(
          "UPDATE memberships SET expires_at=now()-interval '1 second' WHERE user_id=$1",
          [userId],
        ),
      );
      assert.equal((await call("book", { id: buyer.id }, review)).status, 403);
      await ok("grant", grant, b);
      await ok("revoke", { id: buyer.id, userId }, b);
      assert.equal((await call("book", { id: buyer.id }, review)).status, 403);
    },
  );
  await t.test(
    "Locked-period acceptance rolls back exchange, invoice and audit together",
    async () => {
      await createSale("doc3");
      await ok(
        "send",
        { id: seller.id, partner: buyer.id, invoiceId: "doc3" },
        a,
      );
      await ok(
        "post",
        {
          id: buyer.id,
          command: {
            id: "close",
            type: "lock",
            date: "2026-04-30",
            reason: "April reviewed",
          },
        },
        b,
      );
      const item = (await ok("exchange", { id: buyer.id }, b)).find(
        (e: { invoice_id: string }) => e.invoice_id === "doc3",
      );
      assert.equal(
        (
          await call(
            "decide",
            {
              id: buyer.id,
              exchangeId: item.id,
              decision: "accept",
              claimItc: true,
            },
            b,
          )
        ).status,
        422,
      );
      assert.equal(
        (await ok("exchange", { id: buyer.id }, b)).find(
          (e: { id: string }) => e.id === item.id,
        ).status,
        "sent",
      );
      const ar = await ok("archive", { id: buyer.id }, b);
      assert.equal(ar.book.invoices.length, 1);
      assert.equal(ar.audit.length, 2);
    },
  );
  await t.test(
    "Failure after event insert rolls back all database effects",
    async () => {
      await transaction((tx) =>
        tx.query(
          "ALTER TABLE journal_lines ADD CONSTRAINT test_failure CHECK (debit<>987654)",
        ),
      );
      const failed = await call(
        "post",
        {
          id: seller.id,
          command: {
            type: "journal",
            kind: "journal",
            id: "interrupted",
            date: "2026-05-01",
            memo: "Rollback fixture",
            lines: [
              { account: "1010", debit: 987654, credit: 0 },
              { account: "3000", debit: 0, credit: 987654 },
            ],
          },
        },
        a,
      );
      assert.equal(failed.status, 503);
      const stored = await transaction((tx) =>
        tx.query(
          "SELECT operation_id FROM events WHERE operation_id='interrupted'",
        ),
      );
      assert.equal(stored.rows.length, 0);
      assert.ok(
        !(await ok("book", { id: seller.id }, a)).commands.some(
          (c: { id: string }) => c.id === "interrupted",
        ),
      );
    },
  );
  await t.test(
    "Runtime role can post and browse with immutable journal and event privileges",
    async () => {
      await db.exec("CREATE ROLE cost_app");
      await db.exec(
        await readFile(
          new URL("../database/runtime-grants.sql", import.meta.url),
          "utf8",
        ),
      );
      await db.exec("SET ROLE cost_app");
      try {
        await createSale("runtime-role");
        const ids = await ok(
          "register",
          {
            id: seller.id,
            kind: "sale",
            offset: 0,
            revision: 100,
            search: "INV-",
          },
          a,
        );
        assert.ok(ids.includes("runtime-role"));
        await assert.rejects(
          transaction((tx) =>
            tx.query("UPDATE events SET payload=payload WHERE false"),
          ),
          /permission denied/,
        );
        await assert.rejects(
          transaction((tx) =>
            tx.query("DELETE FROM journal_lines WHERE false"),
          ),
          /permission denied/,
        );
      } finally {
        await db.exec("RESET ROLE");
      }
    },
  );
  await ok("logout", {}, a);
  assert.equal((await call("books", undefined, a)).status, 401);
});
const reviewSql = await readFile(
  new URL("../database/004_exchange_review.sql", import.meta.url),
  "utf8",
);
const bankSql = await readFile(
  new URL("../database/003_reconciliation.sql", import.meta.url),
  "utf8",
);
const stockSql = await readFile(
  new URL("../database/002_inventory.sql", import.meta.url),
  "utf8",
);
const awaitSql = await readFile(
  new URL("../database/001_books.sql", import.meta.url),
  "utf8",
);
