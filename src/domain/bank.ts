import { type Book, type Command, type StatementRow } from "./types.ts";
import { add, date, ensure, fields, integer, word } from "./validation.ts";
export const bankRows = (book: Book) =>
  book.commands.flatMap((c) => (c.type === "statement" ? c.rows : []));
export function matches(book: Book) {
  const map = new Map<string, string>();
  for (const c of book.commands) {
    if (c.type === "match") map.set(c.reference, c.journalId);
    if (c.type === "unmatch") map.delete(c.reference);
  }
  return map;
}
export function validateBank(
  b: Book,
  c: Extract<Command, { type: "statement" | "match" | "unmatch" }>,
) {
  const rows = bankRows(b),
    linked = matches(b);
  if (c.type === "statement") {
    fields(c, ["id", "type", "date", "rows"]);
    ensure(
      Array.isArray(c.rows) && c.rows.length > 0 && c.rows.length <= 500,
      "Import 1–500 statement lines per file.",
    );
    const seen = new Set(rows.map((r) => r.reference));
    for (const row of c.rows) {
      fields(row, ["reference", "date", "description", "moneyIn", "moneyOut"]);
      word(row.reference, "bank reference", 90);
      word(row.description, "bank description", 250);
      date(row.date);
      ensure(
        row.date <= c.date && (!b.lockedThrough || row.date > b.lockedThrough),
        "Statement row falls outside the open period.",
      );
      integer(row.moneyIn, "credit");
      integer(row.moneyOut, "debit");
      ensure(
        Boolean(row.moneyIn) !== Boolean(row.moneyOut),
        "Use one positive bank credit or debit.",
      );
      ensure(
        !seen.has(row.reference),
        "Duplicate bank reference: " + row.reference,
      );
      seen.add(row.reference);
    }
    return;
  }
  const row = rows.find((r) => r.reference === c.reference);
  ensure(
    row &&
      row.date <= c.date &&
      (!b.lockedThrough || row.date > b.lockedThrough),
    "Choose a statement row in an open period.",
  );
  if (c.type === "unmatch") {
    fields(c, ["id", "type", "date", "reference", "reason"]);
    word(c.reason, "reason");
    ensure(linked.has(c.reference), "The row is already unmatched.");
    return;
  }
  fields(c, ["id", "type", "date", "reference", "journalId"]);
  const j = b.journals.find((j) => j.id === c.journalId);
  ensure(
    j &&
      j.date <= c.date &&
      (!b.lockedThrough || j.date > b.lockedThrough) &&
      j.kind !== "reversal" &&
      !b.journals.some((x) => x.reverses === j.id),
    "Select an active bank posting in an open period.",
  );
  ensure(
    !linked.has(c.reference) && ![...linked.values()].includes(j.id),
    "Row or journal already reconciled.",
  );
  ensure(
    bankAmount(b, j.id) === row.moneyIn - row.moneyOut,
    "Statement and bank journal amounts differ.",
  );
}
export function bankAmount(b: Book, journalId: string) {
  return (
    b.journals
      .find((j) => j.id === journalId)
      ?.lines.filter((l) => l.account === "1010")
      .reduce((v, l) => add(v, l.debit - l.credit), 0) ?? 0
  );
}
export function statementRow(
  record: Record<string, string>,
  amount: (s: string) => number,
): StatementRow {
  return {
    reference: record.reference.trim(),
    date: record.date.trim(),
    description: record.description.trim(),
    moneyIn: amount(record.money_in || "0"),
    moneyOut: amount(record.money_out || "0"),
  };
}
