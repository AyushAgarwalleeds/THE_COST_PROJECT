import { createHash, randomUUID } from "node:crypto";
import {
  applyCommand,
  createBook,
  isReversed,
  outstanding,
  type Book,
  type Command,
  type Invoice,
} from "../domain/index.ts";
import { canonical, ensure, record, word } from "../domain/validation.ts";
export interface Db {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    values?: unknown[],
  ): Promise<{ rows: T[] }>;
}
export class ServiceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
function forbid(): never {
  throw new ServiceError(
    403,
    "This operation requires an active company permission.",
  );
}
export function uuid(value: unknown): string {
  ensure(
    typeof value === "string" &&
      /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value),
    "Enter a valid COST identifier.",
  );
  return value;
}
type Role = "owner" | "bookkeeper" | "reviewer";
export async function service(db: Db, user: string, op: string, raw: unknown) {
  uuid(user);
  record(raw);
  const data = raw;
  const log = async (company: string, kind: string, detail: unknown) =>
    db.query(
      "INSERT INTO actions(company_id,actor,kind,detail) VALUES ($1,$2,$3,$4)",
      [company, user, kind, JSON.stringify(detail)],
    );
  const access = async (
    company: string,
    capability: "read" | "post" | "owner",
  ) => {
    const row = (
      await db.query<{ role: Role }>(
        "SELECT role FROM memberships WHERE company_id=$1 AND user_id=$2 AND (expires_at IS NULL OR expires_at>clock_timestamp()) FOR SHARE",
        [company, user],
      )
    ).rows[0];
    if (
      !row ||
      (capability === "owner" && row.role !== "owner") ||
      (capability === "post" && row.role === "reviewer")
    )
      forbid();
    return row.role;
  };
  const bookFor = async (company: string, lock = false) => {
    const { rows } = await db.query<{ projection: Book }>(
      "SELECT projection FROM companies WHERE id=$1" +
        (lock ? " FOR UPDATE" : ""),
      [company],
    );
    if (!rows[0]) forbid();
    return rows[0].projection;
  };
  const putAccount = (company: string, a: Book["accounts"][number]) =>
    db.query("INSERT INTO accounts VALUES ($1,$2,$3,$4)", [
      company,
      a.code,
      a.name,
      a.group,
    ]);
  const post = async (book: Book, c: Command) => {
    const next = applyCommand(book, c);
    if (next === book) return book;
    const company = book.company.id,
      revision = next.commands.length;
    await db.query(
      "INSERT INTO events (company_id,revision,operation_id,actor,payload) VALUES ($1,$2,$3,$4,$5)",
      [company, revision, c.id, user, JSON.stringify(c)],
    );
    if (c.type === "account") await putAccount(company, next.accounts.at(-1)!);
    if (next.journals.length > book.journals.length) {
      const j = next.journals.at(-1)!;
      await db.query("INSERT INTO journals VALUES ($1,$2,$3,$4,$5,$6)", [
        company,
        j.id,
        j.date,
        j.kind,
        j.memo,
        j.reverses ?? null,
      ]);
      for (const [i, l] of j.lines.entries())
        await db.query("INSERT INTO journal_lines VALUES ($1,$2,$3,$4,$5,$6)", [
          company,
          j.id,
          i,
          l.account,
          l.debit,
          l.credit,
        ]);
    }
    if (c.type === "statement")
      for (const r of c.rows)
        await db.query("INSERT INTO bank_rows VALUES ($1,$2,$3,$4,$5,$6,$7)", [
          company,
          r.reference,
          c.id,
          r.date,
          r.description,
          r.moneyIn,
          r.moneyOut,
        ]);
    if (c.type === "match")
      await db.query("INSERT INTO bank_matches VALUES ($1,$2,$3)", [
        company,
        c.reference,
        c.journalId,
      ]);
    if (c.type === "unmatch")
      await db.query(
        "DELETE FROM bank_matches WHERE company_id=$1 AND reference=$2",
        [company, c.reference],
      );
    if (c.type === "item")
      await db.query("INSERT INTO items VALUES ($1,$2,$3,$4,$5)", [
        company,
        c.sku,
        c.name,
        c.unit,
        c.category,
      ]);
    if (c.type === "bom") {
      await db.query("INSERT INTO recipes VALUES ($1,$2,$3)", [
        company,
        c.id,
        c.output,
      ]);
      for (const m of c.components)
        await db.query("INSERT INTO recipe_materials VALUES ($1,$2,$3,$4)", [
          company,
          c.id,
          m.sku,
          m.quantityMilli,
        ]);
    }
    for (const [i, m] of (next.movements || [])
      .slice(book.movements?.length || 0)
      .entries())
      await db.query(
        "INSERT INTO stock_movements VALUES ($1,$2,$3,$4,$5,$6,$7)",
        [company, c.id, i, m.sku, m.date, m.quantityMilli, m.value],
      );
    if (c.type === "invoice") {
      const inv = next.invoices.at(-1)!;
      await db.query("INSERT INTO invoices VALUES ($1,$2,$3,$4,$5,$6)", [
        company,
        inv.id,
        inv.number,
        inv.party,
        inv.total,
        JSON.stringify(inv),
      ]);
    }
    if (c.type === "settlement")
      for (const a of c.allocations)
        await db.query("INSERT INTO allocations VALUES ($1,$2,$3,$4)", [
          company,
          c.id,
          a.invoiceId,
          a.amount,
        ]);
    await db.query(
      "UPDATE companies SET projection=$2,revision=$3 WHERE id=$1",
      [company, JSON.stringify(next), revision],
    );
    return next;
  };
  if (op === "me") return { id: user };
  if (op === "books")
    return (
      await db.query(
        "SELECT c.id,c.name,false AS demo,m.role FROM companies c JOIN memberships m ON m.company_id=c.id WHERE m.user_id=$1 AND (expires_at IS NULL OR expires_at>now()) ORDER BY c.name,c.id",
        [user],
      )
    ).rows;
  if (op === "create") {
    const book = createBook({
        id: randomUUID(),
        name: data.name as string,
        stateCode: data.stateCode as string,
        ...(data.gstin !== undefined ? { gstin: data.gstin as string } : {}),
        ...(data.address !== undefined
          ? { address: data.address as string }
          : {}),
      }),
      c = book.company;
    await db.query(
      "INSERT INTO companies(id,name,state_code,projection) VALUES ($1,$2,$3,$4)",
      [c.id, c.name, c.stateCode, JSON.stringify(book)],
    );
    await db.query("INSERT INTO memberships VALUES ($1,$2,'owner',NULL)", [
      c.id,
      user,
    ]);
    for (const a of book.accounts) await putAccount(c.id, a);
    await log(c.id, "company.created", { name: c.name });
    return book;
  }
  const company = uuid(data.id);
  const role = await access(
    company,
    [
      "grant",
      "revoke",
      "allow",
      "archive",
      "members",
      "consent",
      "audit",
    ].includes(op)
      ? "owner"
      : ["post", "send", "decide", "import"].includes(op)
        ? "post"
        : "read",
  );
  if (op === "register") {
    ensure(
      data.kind === "sale" || data.kind === "purchase",
      "Invalid register.",
    );
    ensure(
      typeof data.search === "string" && data.search.length <= 250,
      "Search is too long.",
    );
    ensure(
      Number.isSafeInteger(data.offset) &&
        Number(data.offset) >= 0 &&
        Number.isSafeInteger(data.revision) &&
        Number(data.revision) >= 0,
      "Invalid page.",
    );
    const result = await db.query<{ id: string }>(
      "SELECT i.id FROM events e JOIN invoices i ON i.company_id=e.company_id AND i.id=e.operation_id WHERE e.company_id=$1 AND e.revision<=$2 AND i.number LIKE $3 AND position(lower($4) in lower(i.party || ' ' || i.number))>0 ORDER BY e.revision DESC LIMIT 41 OFFSET $5",
      [
        company,
        data.revision,
        data.kind === "sale" ? "INV-%" : "PUR-%",
        data.search,
        data.offset,
      ],
    );
    return result.rows.map((r) => r.id);
  }
  if (op === "book") return bookFor(company);
  if (op === "audit")
    return (
      await db.query(
        "SELECT operation_id AS id, actor,recorded_at AS at FROM events WHERE company_id=$1 ORDER BY revision",
        [company],
      )
    ).rows;
  if (op === "archive")
    return {
      book: await bookFor(company, true),
      demo: false,
      audit: (
        await db.query(
          "SELECT operation_id AS id, actor,recorded_at AS at FROM events WHERE company_id=$1 ORDER BY revision",
          [company],
        )
      ).rows,
    };
  if (op === "import") {
    ensure(
      Array.isArray(data.commands) &&
        data.commands.length > 0 &&
        data.commands.length <= 500,
      "Import 1–500 source rows.",
    );
    let book = await bookFor(company, true);
    for (const c of data.commands) {
      ensure(
        c?.type === "statement" ||
          (c?.type === "invoice" && c.kind === "sale") ||
          (c?.type === "journal" && c.kind === "opening"),
        "Unsupported import row.",
      );
      book = await post(book, c);
    }
    return book;
  }
  if (op === "post") {
    const command = data.command as Command;
    if (command?.type === "lock" && role !== "owner") forbid();
    const result = await post(await bookFor(company, true), command);
    if (command.type === "reverse" || command.type === "return") {
      const exchange = await db.query<{ id: string; receiver: string }>(
        "SELECT id,receiver FROM exchanges WHERE sender=$1 AND invoice_id=$2",
        [company, command.journalId],
      );
      for (const e of exchange.rows) {
        const previous = await db.query(
          "SELECT id FROM actions WHERE company_id=$1 AND kind=\u0027sender.reversal\u0027 AND detail->>\u0027operation\u0027=$2",
          [e.receiver, company + "/" + command.id],
        );
        if (!previous.rows.length)
          await log(e.receiver, "sender.reversal", {
            exchange: e.id,
            operation: company + "/" + command.id,
            date: command.date,
          });
      }
    }
    return result;
  }
  if (op === "members")
    return (
      await db.query(
        "SELECT user_id,role,expires_at FROM memberships WHERE company_id=$1 ORDER BY role,user_id",
        [company],
      )
    ).rows;
  if (op === "grant" || op === "revoke") {
    const to = uuid(data.userId);
    ensure(to !== user, "You cannot change your own access.");
    await bookFor(company, true);
    if (op === "revoke")
      await db.query(
        "DELETE FROM memberships WHERE company_id=$1 AND user_id=$2 AND role<>'owner'",
        [company, to],
      );
    else {
      ensure(
        ["reviewer", "bookkeeper"].includes(String(data.role)),
        "Choose a supported role.",
      );
      ensure(
        typeof data.expiry === "string" &&
          Number.isFinite(Date.parse(data.expiry)) &&
          Date.parse(data.expiry) > Date.now(),
        "Choose a future expiry.",
      );
      await db.query(
        "INSERT INTO memberships VALUES ($1,$2,$3,$4) ON CONFLICT(company_id,user_id) DO UPDATE SET role=excluded.role,expires_at=excluded.expires_at WHERE memberships.role<>'owner'",
        [company, to, data.role, data.expiry],
      );
    }
    await log(company, op, {
      userId: to,
      role: data.role,
      expiry: data.expiry,
    });
    return { ok: true };
  }
  if (op === "allow") {
    const sender = uuid(data.partner);
    ensure(
      sender !== company &&
        (await db.query("SELECT id FROM companies WHERE id=$1", [sender])).rows
          .length,
      "Unknown partner ID.",
    );
    await db.query(
      "INSERT INTO partners VALUES ($1,$2) ON CONFLICT DO NOTHING",
      [company, sender],
    );
    await log(company, "partner.allowed", { sender });
    return { ok: true };
  }
  if (op === "review") {
    word(data.note, "review note", 1000);
    await log(company, "review.note", { text: data.note });
    return { ok: true };
  }
  if (op === "activity")
    return (
      await db.query(
        "SELECT actor,kind,detail,recorded_at FROM actions WHERE company_id=$1 ORDER BY id DESC LIMIT 100",
        [company],
      )
    ).rows;
  if (op === "consent" || op === "balances") {
    const exchange = uuid(data.exchangeId),
      e = (
        await db.query<{
          sender: string;
          receiver: string;
          invoice_id: string;
          purchase_id: string;
        }>(
          "SELECT sender,receiver,invoice_id,purchase_id FROM exchanges WHERE id=$1 AND status=\u0027accepted\u0027 AND (sender=$2 OR receiver=$2) FOR SHARE",
          [exchange, company],
        )
      ).rows[0];
    if (!e) forbid();
    if (op === "consent") {
      ensure(typeof data.allow === "boolean", "Confirm disclosure setting.");
      if (data.allow)
        await db.query(
          "INSERT INTO balance_consents VALUES ($1,$2) ON CONFLICT DO NOTHING",
          [exchange, company],
        );
      else
        await db.query(
          "DELETE FROM balance_consents WHERE exchange_id=$1 AND company_id=$2",
          [exchange, company],
        );
      await log(company, "balance.consent", { exchange, allow: data.allow });
      return { ok: true };
    }
    const shares = await db.query(
      "SELECT company_id FROM balance_consents WHERE exchange_id=$1 AND company_id IN ($2,$3) FOR SHARE",
      [exchange, e.sender, e.receiver],
    );
    if (shares.rows.length !== 2) return { shared: false };
    const books = (
      await db.query<{ id: string; projection: Book }>(
        "SELECT id,projection FROM companies WHERE id IN ($1,$2)",
        [e.sender, e.receiver],
      )
    ).rows;
    const seller = books.find((b) => b.id === e.sender)!.projection,
      buyer = books.find((b) => b.id === e.receiver)!.projection;
    return {
      shared: true,
      seller: outstanding(seller, e.invoice_id),
      buyer: outstanding(buyer, e.purchase_id),
    };
  }
  if (op === "exchange")
    return (
      await db.query(
        "SELECT id,sender,receiver,invoice_id,snapshot,digest,status,reason,expires_at,purchase_id FROM exchanges WHERE sender=$1 OR receiver=$1 ORDER BY expires_at DESC LIMIT 200",
        [company],
      )
    ).rows;
  if (op === "send") {
    const recipient = uuid(data.partner),
      book = await bookFor(company, true);
    const inv = book.invoices.find(
      (i) => i.id === data.invoiceId && i.kind === "sale",
    );
    ensure(inv && !isReversed(book, inv.id), "Choose an active sales invoice.");
    const allowed = await db.query<{ name: string; state_code: string }>(
      "SELECT c.name,c.state_code FROM partners p JOIN companies c ON c.id=p.receiver WHERE p.receiver=$1 AND p.sender=$2",
      [recipient, company],
    );
    ensure(
      allowed.rows[0],
      "The recipient must authorise this company ID first.",
    );
    ensure(
      inv.party === allowed.rows[0].name &&
        inv.supplyState === allowed.rows[0].state_code,
      "The billed name and place of supply must match the receiving company.",
    );
    const snapshot = { seller: book.company, invoice: inv },
      digest = createHash("sha256").update(canonical(snapshot)).digest("hex");
    const sent = await db.query(
      "INSERT INTO exchanges(id,sender,receiver,invoice_id,snapshot,digest,status,expires_at) VALUES ($1,$2,$3,$4,$5,$6,'sent',now()+interval '30 days') ON CONFLICT(sender,invoice_id) DO NOTHING RETURNING id",
      [
        randomUUID(),
        company,
        recipient,
        inv.id,
        JSON.stringify(snapshot),
        digest,
      ],
    );
    if (sent.rows.length)
      await log(company, "invoice.sent", {
        invoice: inv.id,
        recipient,
        digest,
      });
    else
      ensure(
        (
          await db.query(
            "SELECT id FROM exchanges WHERE sender=$1 AND invoice_id=$2 AND receiver=$3",
            [company, inv.id, recipient],
          )
        ).rows.length,
        "Invoice already shared with a different recipient.",
      );
    return { ok: true };
  }
  if (op === "decide") {
    const exchange = uuid(data.exchangeId);
    const entry = (
      await db.query<{
        id: string;
        sender: string;
        status: string;
        snapshot: { seller: Book["company"]; invoice: Invoice };
        digest: string;
        expired: boolean;
      }>(
        "SELECT *,expires_at<=now() AS expired FROM exchanges WHERE id=$1 AND receiver=$2 FOR UPDATE",
        [exchange, company],
      )
    ).rows[0];
    if (!entry) forbid();
    const accept = data.decision === "accept";
    ensure(accept || data.decision === "reject", "Choose accept or reject.");
    if (entry.status === (accept ? "accepted" : "rejected"))
      return { ok: true };
    ensure(
      entry.status === "sent" && !entry.expired,
      "Exchange has expired or already been decided.",
    );
    const { seller, invoice } = entry.snapshot;
    ensure(
      createHash("sha256").update(canonical(entry.snapshot)).digest("hex") ===
        entry.digest,
      "Snapshot integrity check failed.",
    );
    if (accept) {
      ensure(
        typeof data.claimItc === "boolean",
        "Confirm input credit eligibility.",
      );
      // Lock both companies in the same order, including exchanges travelling in opposite directions.
      await db.query(
        "SELECT id FROM companies WHERE id IN ($1,$2) ORDER BY id FOR UPDATE",
        [company, entry.sender],
      );
      ensure(
        !isReversed(await bookFor(entry.sender), invoice.id),
        "The sender has reversed this invoice.",
      );
      const purchase: Command = {
        type: "invoice",
        id: exchange,
        kind: "purchase",
        date: invoice.date,
        party: seller.name,
        ...(seller.gstin ? { partyGstin: seller.gstin } : {}),
        ...(seller.address ? { partyAddress: seller.address } : {}),
        supplierState: seller.stateCode,
        supplyState: invoice.supplyState,
        reference: invoice.number,
        claimItc: data.claimItc,
        lines: invoice.lines.map(
          ({ taxable, cgst, sgst, igst, total, sku, ...input }) => input,
        ),
      };
      const buyer = await bookFor(company),
        updated = await post(buyer, purchase);
      ensure(
        updated.invoices.find((i) => i.id === exchange)?.total ===
          invoice.total,
        "Invoice totals did not reconcile.",
      );
    } else word(data.reason, "rejection reason");
    await db.query(
      "UPDATE exchanges SET status=$2,reason=$3,purchase_id=$4 WHERE id=$1",
      [
        exchange,
        accept ? "accepted" : "rejected",
        accept ? null : data.reason,
        accept ? exchange : null,
      ],
    );
    for (const entity of [company, entry.sender])
      await log(entity, accept ? "exchange.accepted" : "exchange.rejected", {
        exchange,
        digest: entry.digest,
      });
    return { ok: true };
  }
  throw new ServiceError(404, "Unknown operation.");
}
