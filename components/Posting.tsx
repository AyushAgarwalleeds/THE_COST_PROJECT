"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  calculateInvoice,
  isReversed,
  outstanding,
  type Book,
  type Command,
  type LineInput,
} from "../src/domain/index";
import { currentMode, draft } from "../src/storage/client";
import { StateSelect } from "./Common";
import { money, scaled, today } from "./format";
export type FormKind =
  | "sale"
  | "purchase"
  | "receipt"
  | "payment"
  | "journal"
  | "opening"
  | "reverse"
  | "return"
  | "lock"
  | "account";
interface EditLine {
  sku?: string;
  description: string;
  qty: string;
  price: string;
  rate: string;
  discount: string;
  hsn: string;
}
const empty = (): EditLine => ({
  description: "",
  qty: "1",
  price: "",
  rate: "0",
  discount: "0",
  hsn: "",
});
const asInput = (l: EditLine, inclusive: boolean): LineInput => ({
  ...(l.sku ? { sku: l.sku } : {}),
  description: l.description.trim(),
  quantityMilli: scaled(l.qty, 3),
  unitPrice: scaled(l.price),
  gstBps: scaled(l.rate),
  discount: scaled(l.discount || "0"),
  inclusive,
  ...(l.hsn ? { hsn: l.hsn } : {}),
});
export default function Posting({
  book,
  kind,
  initial,
  save,
}: {
  book: Book;
  kind: FormKind;
  initial?: string;
  save: (c: Command) => Promise<void>;
}) {
  const company = book.company,
    invoice = kind === "sale" || kind === "purchase",
    payment = kind === "payment" || kind === "receipt";
  const selected = book.invoices.find((i) => i.id === initial);
  const [party, setParty] = useState(selected?.party || ""),
    [day, setDay] = useState(today()),
    [due, setDue] = useState(""),
    [ref, setRef] = useState(""),
    [supplier, setSupplier] = useState(company.stateCode),
    [supply, setSupply] = useState(company.stateCode);
  const [partyGstin, setPartyGstin] = useState(""),
    [partyAddress, setPartyAddress] = useState("");
  const [lines, setLines] = useState<EditLine[]>([empty()]),
    [inclusive, setInclusive] = useState(false),
    [itc, setItc] = useState(false);
  const [amount, setAmount] = useState(
      selected ? String(outstanding(book, selected.id) / 100) : "",
    ),
    [alloc, setAlloc] = useState<Record<string, string>>(
      selected
        ? { [selected.id]: String(outstanding(book, selected.id) / 100) }
        : {},
    );
  const [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [draftError, setDraftError] = useState(""),
    [operation, setOperation] = useState(() => crypto.randomUUID());
  const lock = useRef(false),
    committed = useRef(false);
  const key = company.id + "/" + kind,
    localDraft = invoice && currentMode() === "local";
  useEffect(() => {
    let live = true;
    if (localDraft)
      draft<{
        party: string;
        day: string;
        due: string;
        ref: string;
        supplier: string;
        supply: string;
        lines: EditLine[];
        inclusive: boolean;
        itc: boolean;
        operation: string;
        partyGstin?: string;
        partyAddress?: string;
      }>(key)
        .then((d) => {
          if (!live) return;
          if (d && !book.commands.some((c) => c.id === d.operation)) {
            setParty(d.party);
            setDay(d.day);
            setDue(d.due);
            setRef(d.ref);
            setSupplier(d.supplier);
            setSupply(d.supply);
            setLines(d.lines);
            setInclusive(d.inclusive);
            setItc(d.itc);
            setOperation(d.operation);
            setPartyGstin(d.partyGstin || "");
            setPartyAddress(d.partyAddress || "");
          }
          setReady(true);
        })
        .catch(() => {
          if (live) {
            setDraftError("Draft storage unavailable.");
            setReady(true);
          }
        });
    else setReady(true);
    return () => {
      live = false;
    };
  }, [key, localDraft, book.commands]);
  useEffect(() => {
    if (localDraft && ready && !committed.current)
      draft(key, {
        party,
        day,
        due,
        ref,
        supplier,
        supply,
        lines,
        inclusive,
        itc,
        operation,
        partyGstin,
        partyAddress,
      }).catch(() => setDraftError("Draft could not be saved on this device."));
  }, [
    key,
    localDraft,
    ready,
    party,
    day,
    due,
    ref,
    supplier,
    supply,
    lines,
    inclusive,
    itc,
    operation,
    partyGstin,
    partyAddress,
  ]);
  const open = book.invoices.filter(
    (i) =>
      i.kind === (kind === "receipt" ? "sale" : "purchase") &&
      i.party === party &&
      outstanding(book, i.id, day) > 0,
  );
  let preview;
  if (invoice)
    try {
      preview = calculateInvoice(
        lines.map((l) => asInput(l, inclusive)),
        supplier,
        supply,
      );
    } catch {}
  const edit = (index: number, k: keyof EditLine, v: string) =>
    setLines(lines.map((l, i) => (i === index ? { ...l, [k]: v } : l)));
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget),
      val = (k: string) => String(f.get(k) || "").trim();
    try {
      const base = { id: operation, date: day };
      let c: Command;
      if (kind === "sale" || kind === "purchase")
        c = {
          ...base,
          type: "invoice",
          kind,
          party: party.trim(),
          ...(partyGstin.trim()
            ? { partyGstin: partyGstin.trim().toUpperCase() }
            : {}),
          ...(partyAddress.trim() ? { partyAddress: partyAddress.trim() } : {}),
          supplyState: supply,
          ...(kind === "purchase"
            ? { supplierState: supplier, claimItc: itc }
            : {}),
          ...(due ? { dueDate: due } : {}),
          ...(ref.trim() ? { reference: ref.trim() } : {}),
          lines: lines.map((l) => asInput(l, inclusive)),
        };
      else if (kind === "receipt" || kind === "payment")
        c = {
          ...base,
          type: "settlement",
          kind,
          party: party.trim(),
          amount: scaled(amount),
          channel: val("channel") as "cash" | "bank",
          allocations: open
            .filter((i) => alloc[i.id] && scaled(alloc[i.id]) > 0)
            .map((i) => ({ invoiceId: i.id, amount: scaled(alloc[i.id]) })),
        };
      else if (kind === "journal" || kind === "opening")
        c = {
          ...base,
          type: "journal",
          kind,
          memo: val("memo"),
          lines: [
            { account: val("debit"), debit: scaled(amount), credit: 0 },
            { account: val("credit"), debit: 0, credit: scaled(amount) },
          ],
        };
      else if (kind === "reverse" || kind === "return")
        c = {
          ...base,
          type: kind,
          journalId: val("target"),
          reason: val("memo"),
        };
      else if (kind === "lock")
        c = { ...base, type: "lock", reason: val("memo") };
      else
        c = {
          ...base,
          type: "account",
          name: val("memo"),
          code: val("code"),
          group: val("group") as Book["accounts"][number]["group"],
        };
      await save(c);
      committed.current = true;
      if (localDraft) await draft(key, null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Posting failed.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  if (!ready) return <p role="status">Opening form…</p>;
  return (
    <form className="form" onSubmit={submit}>
      <div className="grid2">
        <label>
          {kind === "lock" ? "Lock through" : "Posting date"}
          <input
            required
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />
        </label>
        {invoice && (
          <label>
            Due date
            <input
              type="date"
              min={day}
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
        )}
      </div>
      {(payment || invoice) && (
        <label>
          {kind === "sale" || kind === "receipt" ? "Customer" : "Supplier"}
          <input
            required
            maxLength={160}
            list="party-options"
            value={party}
            onChange={(e) => {
              setParty(e.target.value);
              setAlloc({});
            }}
          />
          <datalist id="party-options">
            {[...new Set(book.invoices.map((i) => i.party))].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </datalist>
        </label>
      )}
      {invoice && (
        <>
          <details>
            <summary>Party registration details</summary>
            <div className="grid2">
              <label>
                Party GSTIN
                <input
                  maxLength={15}
                  value={partyGstin}
                  onChange={(e) => setPartyGstin(e.target.value)}
                />
              </label>
              <label>
                Party address
                <input
                  maxLength={400}
                  value={partyAddress}
                  onChange={(e) => setPartyAddress(e.target.value)}
                />
              </label>
            </div>
          </details>
          <div className="grid2">
            <label>
              Place of supply
              <StateSelect value={supply} onChange={setSupply} />
            </label>
            {kind === "purchase" ? (
              <label>
                Supplier registration state
                <StateSelect value={supplier} onChange={setSupplier} />
              </label>
            ) : (
              <label>
                Customer reference
                <input value={ref} onChange={(e) => setRef(e.target.value)} />
              </label>
            )}
          </div>
          {kind === "purchase" && (
            <label>
              Supplier invoice number
              <input
                required
                value={ref}
                onChange={(e) => setRef(e.target.value)}
              />
            </label>
          )}
          <label className="check">
            <input
              type="checkbox"
              checked={inclusive}
              onChange={(e) => setInclusive(e.target.checked)}
            />{" "}
            Prices include GST
          </label>
          {lines.map((l, i) => (
            <fieldset key={i}>
              <legend>Line {i + 1}</legend>
              {book.commands.some((c) => c.type === "item") && (
                <label>
                  Stock item
                  <select
                    value={l.sku || ""}
                    onChange={(e) => edit(i, "sku", e.target.value)}
                  >
                    <option value="">Service / expense</option>
                    {book.commands
                      .filter((c) => c.type === "item")
                      .map((c) => (
                        <option key={c.sku} value={c.sku}>
                          {c.sku} · {c.name} ({c.unit})
                        </option>
                      ))}
                  </select>
                </label>
              )}
              <label>
                Description
                <input
                  required
                  maxLength={500}
                  value={l.description}
                  onChange={(e) => edit(i, "description", e.target.value)}
                />
              </label>
              <div className="linegrid">
                {(
                  [
                    ["qty", "Quantity"],
                    ["price", "Unit price (₹)"],
                    ["rate", "GST (%)"],
                    ["discount", "Discount (₹)"],
                    ["hsn", "HSN / SAC"],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k}>
                    {label}
                    <input
                      inputMode="decimal"
                      required={k !== "hsn" && k !== "discount"}
                      value={l[k]}
                      onChange={(e) => edit(i, k, e.target.value)}
                    />
                  </label>
                ))}
              </div>
              {lines.length > 1 && (
                <button
                  type="button"
                  className="textlink"
                  onClick={() => setLines(lines.filter((_, n) => n !== i))}
                >
                  Remove line
                </button>
              )}
            </fieldset>
          ))}
          <button
            type="button"
            className="outline"
            onClick={() => setLines([...lines, empty()])}
          >
            + Add line
          </button>
          {kind === "purchase" && (
            <label className="check">
              <input
                type="checkbox"
                checked={itc}
                onChange={(e) => setItc(e.target.checked)}
              />{" "}
              Record eligible input tax credit
            </label>
          )}
          {preview && (
            <div className="summary">
              <span>
                Taxable {money(preview.taxable)} · GST{" "}
                {money(preview.total - preview.taxable)}
              </span>
              <strong>{money(preview.total)}</strong>
            </div>
          )}
        </>
      )}
      {(payment || kind === "journal" || kind === "opening") && (
        <label>
          Amount (₹)
          <input
            required
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
      )}
      {payment && (
        <>
          <label>
            Account
            <select name="channel">
              <option value="bank">Bank</option>
              <option value="cash">Cash in hand</option>
            </select>
          </label>
          <fieldset>
            <legend>Invoice allocations</legend>
            {open.length ? (
              open.map((i) => (
                <label key={i.id}>
                  {i.number} · outstanding {money(outstanding(book, i.id, day))}
                  <input
                    aria-label={"Allocate to " + i.number}
                    inputMode="decimal"
                    value={alloc[i.id] || ""}
                    onChange={(e) =>
                      setAlloc({ ...alloc, [i.id]: e.target.value })
                    }
                  />
                </label>
              ))
            ) : (
              <p>Unallocated money posts as an advance for this party.</p>
            )}
          </fieldset>
        </>
      )}
      {(kind === "journal" || kind === "opening") && (
        <div className="grid2">
          {["debit", "credit"].map((side, i) => (
            <label key={side}>
              {i ? "Credit" : "Debit"} account
              <select name={side} defaultValue={i ? "3000" : "1010"}>
                {book.accounts
                  .filter(
                    (a) =>
                      ![
                        "1100",
                        "1110",
                        "2000",
                        "2010",
                        "1201",
                        "1202",
                        "1203",
                        "2101",
                        "2102",
                        "2103",
                        "1400",
                        "1410",
                        "5010",
                      ].includes(a.code),
                  )
                  .map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.code} · {a.name}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </div>
      )}
      {(kind === "reverse" || kind === "return") && (
        <label>
          {kind === "return" ? "Invoice for full return" : "Journal to reverse"}
          <select name="target" defaultValue={initial} required>
            {book.journals
              .filter(
                (j) =>
                  !j.reverses &&
                  !isReversed(book, j.id) &&
                  (kind !== "return" ||
                    j.kind === "sale" ||
                    j.kind === "purchase"),
              )
              .map((j) => (
                <option key={j.id} value={j.id}>
                  {j.date} · {j.kind} · {j.memo}
                </option>
              ))}
          </select>
        </label>
      )}
      {kind === "account" && (
        <div className="grid2">
          <label>
            Account code
            <input required name="code" pattern="[1-9][0-9]{3,7}" />
          </label>
          <label>
            Group
            <select name="group">
              {["asset", "liability", "equity", "income", "expense"].map(
                (g) => (
                  <option key={g}>{g}</option>
                ),
              )}
            </select>
          </label>
        </div>
      )}
      {!payment && !invoice && (
        <label>
          {kind === "account"
            ? "Account name"
            : kind === "lock" || kind === "reverse" || kind === "return"
              ? "Reason"
              : "Description"}
          <input name="memo" required maxLength={160} />
        </label>
      )}
      {kind === "lock" && (
        <p>
          Posting dates up to and including this date will be closed. This
          release supports forward-only locks.
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {draftError && <p role="status">{draftError}</p>}
      <div className="form-foot">
        <small>{localDraft ? "Draft saved on this device" : ""}</small>
        <button className="btn" disabled={busy}>
          {busy
            ? "Saving…"
            : kind === "lock"
              ? "Lock period"
              : kind === "account"
                ? "Create account"
                : invoice
                  ? "Post document"
                  : "Post entry"}{" "}
          <span>→</span>
        </button>
      </div>
    </form>
  );
}
