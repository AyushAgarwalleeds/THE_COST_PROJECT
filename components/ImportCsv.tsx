"use client";
import { useState } from "react";
import { csvRows } from "../src/domain/csv";
import { columns, previewImport, type ImportType } from "../src/domain/imports";
import type { Book, Command } from "../src/domain/types";
import { download, money, today } from "./format";
export default function ImportCsv({
  book,
  type,
  commit,
}: {
  book: Book;
  type: ImportType;
  commit: (commands: Command[]) => Promise<void>;
}) {
  const [text, setText] = useState(""),
    [headers, setHeaders] = useState<string[]>([]),
    [map, setMap] = useState<Record<string, string>>({}),
    [preview, setPreview] =
      useState<Awaited<ReturnType<typeof previewImport>>>(),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const reset = () => {
    setPreview(undefined);
    setNotice("");
  };
  const fields = columns[type];
  return (
    <details>
      <summary className="textlink">
        {type === "bank"
          ? "Import a bank statement"
          : "Migrate opening journals from CSV"}
      </summary>
      <div className="form">
        <p>
          {type === "bank"
            ? "Use unique bank references, ISO dates, and separate money-in and money-out columns."
            : "Use one balanced opening journal per row, with a stable source reference and balance sheet accounts."}
        </p>
        <button
          className="outline"
          onClick={() =>
            download(
              new Blob(
                [
                  fields.join(",") +
                    "\n" +
                    (type === "bank"
                      ? "BANK-001,2026-04-01,Opening deposit,1000.00,0"
                      : "OPEN-001,2026-04-01,Opening capital,1010,3000,1000.00") +
                    "\n",
                ],
                { type: "text/csv" },
              ),
              "cost-" + type + "-sample.csv",
            )
          }
        >
          Download sample CSV
        </button>
        <label>
          CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={async (e) => {
              reset();
              setText("");
              setHeaders([]);
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                if (file.size > 1024 * 1024)
                  throw Error("Choose a file under 1 MiB.");
                const source = await file.text(),
                  h = csvRows(source).headers;
                setText(source);
                setHeaders(h);
                setMap(
                  Object.fromEntries(
                    fields.map((f) => [f, h.includes(f) ? f : ""]),
                  ),
                );
              } catch (e) {
                setNotice((e as Error).message);
              }
            }}
          />
        </label>
        {headers.length > 0 && (
          <>
            <div className="grid2">
              {fields.map((k) => (
                <label key={k}>
                  {k.replaceAll("_", " ")}
                  <select
                    value={map[k] || ""}
                    onChange={(e) => {
                      reset();
                      setMap({ ...map, [k]: e.target.value });
                    }}
                  >
                    <option value="">Choose column</option>
                    {headers.map((h) => (
                      <option key={h}>{h}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <button
              className="outline"
              disabled={busy}
              onClick={async () => {
                reset();
                setBusy(true);
                try {
                  setPreview(
                    await previewImport(book, type, text, map, today()),
                  );
                } catch (e) {
                  setNotice((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Validate and preview
            </button>
          </>
        )}
        {preview && (
          <>
            <p>
              {preview.commands.length} source rows · {preview.existing} already
              imported. Debits {money(preview.debit)} · Credits{" "}
              {money(preview.credit)}.
            </p>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th className="num">Debit</th>
                    <th className="num">Credit</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.commands.slice(0, 30).map((c) => {
                    const row = c.type === "statement" ? c.rows[0] : null;
                    return (
                      <tr key={c.id}>
                        <td>{c.date}</td>
                        <td>
                          {c.type === "journal" ? c.memo : row?.description}
                        </td>
                        <td className="num">
                          {money(
                            row?.moneyOut ??
                              (c.type === "journal" ? c.lines[0].debit : 0),
                          )}
                        </td>
                        <td className="num">
                          {money(
                            row?.moneyIn ??
                              (c.type === "journal" ? c.lines[1].credit : 0),
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <small>First 30 rows shown. All rows are validated.</small>
            <button
              disabled={busy}
              className="btn"
              onClick={async () => {
                setBusy(true);
                try {
                  await commit(preview.commands);
                  setNotice("Import committed.");
                  setText("");
                  setHeaders([]);
                  setPreview(undefined);
                } catch (e) {
                  setNotice((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Confirm import
            </button>
          </>
        )}
        {notice && <p role="status">{notice}</p>}
      </div>
    </details>
  );
}
