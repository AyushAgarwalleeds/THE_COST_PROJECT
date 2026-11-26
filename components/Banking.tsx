"use client";
import { useState } from "react";
import { bankRows, bankAmount, matches } from "../src/domain/bank";
import { isReversed, type Book, type Command } from "../src/domain/index";
import { money, today } from "./format";
import ImportCsv from "./ImportCsv";
export default function Banking({
  book,
  canPost,
  post,
  batch,
}: {
  book: Book;
  canPost: boolean;
  post: (c: Command) => Promise<void>;
  batch: (cs: Command[]) => Promise<void>;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    rows = bankRows(book),
    linked = matches(book);
  return (
    <section className="panel">
      <header>
        <h2>Bank reconciliation</h2>
        <span>
          {linked.size} / {rows.length} matched
        </span>
      </header>
      {canPost && <ImportCsv book={book} type="bank" commit={batch} />}
      {rows.length === 0 && (
        <p className="empty">
          Import a statement, then match its lines to posted bank entries.
        </p>
      )}
      {rows
        .toReversed()
        .slice(0, 200)
        .map((r) => {
          const j = linked.get(r.reference),
            amount = r.moneyIn - r.moneyOut,
            candidates = book.journals.filter(
              (x) =>
                x.kind !== "reversal" &&
                !isReversed(book, x.id) &&
                ![...linked.values()].includes(x.id) &&
                bankAmount(book, x.id) === amount,
            );
          return (
            <details key={r.reference} className="journal">
              <summary>
                {r.date} · {r.reference} · {money(amount)} ·{" "}
                {j ? "Matched" : "Unmatched"}
              </summary>
              <p>{r.description}</p>
              {j && (
                <p>Journal · {book.journals.find((x) => x.id === j)?.memo}</p>
              )}
              {canPost && (
                <form
                  className="form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    setBusy(true);
                    setError("");
                    try {
                      const base = {
                        id: crypto.randomUUID(),
                        date: today(),
                        reference: r.reference,
                      };
                      await post(
                        j
                          ? {
                              ...base,
                              type: "unmatch",
                              reason: String(f.get("reason")).trim(),
                            }
                          : {
                              ...base,
                              type: "match",
                              journalId: String(f.get("journal")),
                            },
                      );
                    } catch (e) {
                      setError((e as Error).message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {j ? (
                    <label>
                      Reason for removing match
                      <input required name="reason" />
                    </label>
                  ) : (
                    <label>
                      Matching bank entry
                      <select required name="journal">
                        <option value="">Choose a journal</option>
                        {candidates.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.date} · {c.memo}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <button
                    className="outline"
                    disabled={busy || (!j && candidates.length === 0)}
                  >
                    {j ? "Remove match" : "Confirm match"}
                  </button>
                </form>
              )}
            </details>
          );
        })}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
