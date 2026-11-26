"use client";
import { useState } from "react";
import { type Book } from "../src/domain/types";
import { archive } from "../src/storage/local";
import { api, currentMode } from "../src/storage/client";
import { type Audit as AuditRow } from "../src/storage/backup";
import { download } from "./format";
export default function Audit({ book }: { book: Book }) {
  const [rows, setRows] = useState<AuditRow[]>(),
    [error, setError] = useState("");
  async function read() {
    const a =
      currentMode() === "local"
        ? (await archive(book.company.id)).audit
        : await api<AuditRow[]>("audit", { id: book.company.id });
    setRows(a);
    return a;
  }
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open) read().catch((e) => setError(e.message));
      }}
    >
      <summary className="textlink">Posting history</summary>
      {error && <p role="alert">{error}</p>}
      {rows && (
        <>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Recorded at</th>
                  <th>Actor</th>
                  <th>Operation</th>
                </tr>
              </thead>
              <tbody>
                {rows
                  .toReversed()
                  .slice(0, 100)
                  .map((r) => (
                    <tr key={r.id}>
                      <td>{new Date(r.at).toLocaleString()}</td>
                      <td>{r.actor}</td>
                      <td>
                        {book.commands.find((c) => c.id === r.id)?.type} ·{" "}
                        {r.id}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <button
            className="outline"
            onClick={async () => {
              try {
                const fresh =
                  currentMode() === "local"
                    ? await archive(book.company.id)
                    : await api<{ book: Book; audit: AuditRow[] }>("archive", {
                        id: book.company.id,
                      });
                download(
                  new Blob(
                    [
                      JSON.stringify(
                        {
                          format: "cost-ledger-export",
                          version: 1,
                          company: fresh.book.company,
                          commands: fresh.book.commands,
                          journals: fresh.book.journals,
                          audit: fresh.audit,
                        },
                        null,
                        2,
                      ),
                    ],
                    { type: "application/json" },
                  ),
                  "cost-ledger-" + book.company.id + ".json",
                );
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            Export ledger and audit JSON
          </button>
        </>
      )}
    </details>
  );
}
