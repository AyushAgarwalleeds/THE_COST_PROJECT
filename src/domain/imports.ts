import { applyCommand, type Book, type Command } from "./index.ts";
import { csvRows, minorUnits } from "./csv.ts";
import { statementRow } from "./bank.ts";
import { add, ensure, word } from "./validation.ts";
export type ImportType = "bank" | "journal";
export const columns = {
  bank: ["reference", "date", "description", "money_in", "money_out"],
  journal: [
    "reference",
    "date",
    "description",
    "debit_account",
    "credit_account",
    "amount",
  ],
};
async function key(type: string, ref: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(type + "\u0000" + ref),
  );
  return (
    type +
    "-" +
    Array.from(new Uint8Array(digest))
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
  );
}
export async function previewImport(
  book: Book,
  type: ImportType,
  text: string,
  map: Record<string, string>,
  postingDate: string,
) {
  const { headers, rows } = csvRows(text),
    keys = columns[type],
    idx = keys.map((k) => headers.indexOf(map[k] || k));
  ensure(
    idx.every((i) => i >= 0) && new Set(idx).size === idx.length,
    "Map each required field to a different CSV column.",
  );
  const records = rows.map((r) =>
    Object.fromEntries(keys.map((k, i) => [k, r[idx[i]].trim()])),
  );
  const commands: Command[] = [],
    seen = new Set<string>();
  let debit = 0,
    credit = 0;
  for (const [i, r] of records.entries()) {
    try {
      word(r.reference, "source reference", 90);
      ensure(!seen.has(r.reference), "Source reference repeated.");
      seen.add(r.reference);
      const id = await key(type, r.reference);
      if (type === "bank") {
        const line = statementRow(r, minorUnits);
        commands.push({ type: "statement", id, date: line.date, rows: [line] });
        debit = add(debit, line.moneyOut);
        credit = add(credit, line.moneyIn);
      } else {
        const amount = minorUnits(r.amount);
        commands.push({
          type: "journal",
          id,
          kind: "opening",
          date: r.date,
          memo: r.description,
          lines: [
            { account: r.debit_account, debit: amount, credit: 0 },
            { account: r.credit_account, debit: 0, credit: amount },
          ],
        });
        debit = add(debit, amount);
        credit = add(credit, amount);
      }
    } catch (e) {
      throw Error("Row " + (i + 2) + ": " + (e as Error).message);
    }
  }
  let preview = book,
    existing = 0;
  for (const [idx, c] of commands.entries()) {
    try {
      ensure(c.date <= postingDate, "Source date is in the future.");
      const next = applyCommand(preview, c);
      if (next === preview) existing++;
      preview = next;
    } catch (e) {
      throw Error("Row " + (idx + 2) + ": " + (e as Error).message);
    }
  }
  return { commands, existing, debit, credit };
}
