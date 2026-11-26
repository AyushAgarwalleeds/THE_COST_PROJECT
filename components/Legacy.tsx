"use client";
import { useState } from "react";
import { legacyPreview } from "../src/domain/legacy";
import type { Book, Command } from "../src/domain/types";
import { money } from "./format";
export default function Legacy({
  book,
  commit,
}: {
  book: Book;
  commit: (cs: Command[]) => Promise<void>;
}) {
  const [result, setResult] =
      useState<Awaited<ReturnType<typeof legacyPreview>>>(),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <details>
      <summary className="textlink">
        Migrate Free GST Billing service invoices
      </summary>
      <div className="form">
        <p>
          Choose a v1.10.86 JSON export for this company. This import posts
          unpaid domestic INR service invoices. COST keeps the original invoice
          number as a reference. A failed bill stops the entire batch.
        </p>
        <label>
          Source JSON export
          <input
            type="file"
            accept=".json,application/json"
            disabled={busy}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              setResult(undefined);
              setMessage("");
              if (!f) return;
              setBusy(true);
              try {
                if (f.size > 1048576) throw Error("Source exceeds 1 MiB.");
                setResult(await legacyPreview(book, await f.text()));
              } catch (e) {
                setMessage((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        {result && (
          <>
            <p>
              {result.commands.length} bills reconciled · {result.existing}{" "}
              already posted. Taxable {money(result.net)} · GST{" "}
              {money(result.tax)} · Gross {money(result.total)}.
            </p>
            <p>
              Other source collections excluded from this bill import:{" "}
              {result.omitted.join(", ") || "none with records"}. Keep your
              original export for source documents, settings and metadata.
            </p>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Original reference</th>
                    <th>Customer</th>
                    <th>Posting date</th>
                  </tr>
                </thead>
                <tbody>
                  {result.commands.map(
                    (c) =>
                      c.type === "invoice" && (
                        <tr key={c.id}>
                          <td>{c.reference}</td>
                          <td>{c.party}</td>
                          <td>{c.date}</td>
                        </tr>
                      ),
                  )}
                </tbody>
              </table>
            </div>
            <button
              className="btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await commit(result.commands);
                  setResult(undefined);
                  setMessage("Invoice migration committed.");
                } catch (e) {
                  setMessage((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Confirm invoice migration
            </button>
          </>
        )}
        {message && <p role="status">{message}</p>}
      </div>
    </details>
  );
}
