import { ensure, small } from "./validation.ts";
// Adapted from DiceCodes' bulkCsv.js parser at a550d9e. See third-party/DiceCodes-MIT.txt.
export function csvRows(input: string) {
  ensure(input.length <= 1024 * 1024, "Choose a CSV file of at most 1 MiB.");
  const s = input.replace(/^\uFEFF/, ""),
    rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false,
    closed = false;
  const finish = () => {
    row.push(cell);
    if (row.some((v) => v.trim() !== "")) rows.push(row);
    row = [];
    cell = "";
    closed = false;
  };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
        closed = true;
      } else cell += ch;
      continue;
    }
    if (ch === ",") {
      row.push(cell);
      cell = "";
      closed = false;
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && s[i + 1] === "\n") i++;
      finish();
      continue;
    }
    ensure(!closed, "Unexpected data after a quoted CSV field.");
    if (ch === '"') {
      ensure(cell === "", "Quote must start a CSV field.");
      quoted = true;
    } else cell += ch;
  }
  ensure(!quoted, "Unclosed CSV quotation.");
  finish();
  ensure(
    rows.length >= 2 && rows.length <= 501,
    "Provide a header and 1–500 data rows.",
  );
  const headers = rows[0].map((x) => x.trim());
  ensure(
    headers.every(Boolean) && new Set(headers).size === headers.length,
    "CSV column names must be unique and present.",
  );
  rows
    .slice(1)
    .forEach((r, i) =>
      ensure(
        r.length === headers.length,
        "Wrong column count at row " + (i + 2) + ".",
      ),
    );
  return { headers, rows: rows.slice(1) };
}
export function minorUnits(text: string, places = 2) {
  const p = text.trim().match(/^(\d+)(?:\.(\d+))?$/);
  ensure(
    p && (p[2]?.length || 0) <= places,
    "Enter a nonnegative decimal with at most " + places + " decimal places.",
  );
  return small(
    BigInt(p[1]) * 10n ** BigInt(places) +
      BigInt((p[2] || "").padEnd(places, "0") || "0"),
  );
}
export function encodeCsv(rows: (string | number)[][]) {
  return rows
    .map((row) =>
      row
        .map((v) => {
          const s = String(v),
            cell =
              typeof v === "string" && /^[\s]*[=+\-@\t\r]/.test(s)
                ? "'" + s
                : s;
          return '"' + cell.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
}
