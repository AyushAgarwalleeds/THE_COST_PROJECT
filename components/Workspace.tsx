"use client";
import { useEffect, useState, type FormEvent } from "react";
import { monthRange } from "../src/domain/period";
import {
  isReversed,
  outstanding,
  reports,
  type Book,
  type Command,
  type Invoice,
} from "../src/domain/index";
import * as store from "../src/storage/client";
import type { Summary } from "../src/storage/local";
import { unseal, type Archive } from "../src/storage/backup";
import Brand from "./Brand";
import Stock from "./Stock";
import Legacy from "./Legacy";
import Register from "./Register";
import Banking from "./Banking";
import Audit from "./Audit";
import { encodeCsv } from "../src/domain/csv";
import ImportCsv from "./ImportCsv";
import { Icon, Modal, StateSelect } from "./Common";
import { download, money, niceDate, today } from "./format";
import Posting, { type FormKind } from "./Posting";
const views = [
  "Overview",
  "Sales",
  "Purchases",
  "Inventory",
  "Banking",
  "Journals",
  "Reports",
  "Settings",
] as const;
type View = (typeof views)[number];
const titles: Record<FormKind, string> = {
  sale: "New sales invoice",
  purchase: "New purchase bill",
  receipt: "Record receipt",
  payment: "Record payment",
  journal: "New journal",
  opening: "Opening balance",
  reverse: "Reverse a posting",
  return: "Issue a full return note",
  lock: "Close a period",
  account: "Create an account",
};
const msg = (e: unknown) =>
  e instanceof Error ? e.message : "The operation failed.";
const href = (id: string, connected: boolean) =>
  "/workspace?book=" +
  encodeURIComponent(id) +
  (connected ? "&mode=connected" : "");
function go(id: string, connected: boolean) {
  location.assign(href(id, connected));
}
export default function Workspace() {
  const [book, setBook] = useState<Book>(),
    [books, setBooks] = useState<Summary[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [view, setView] = useState<View>("Overview"),
    [form, setForm] = useState<FormKind>(),
    [initial, setInitial] = useState<string>(),
    [invoice, setInvoice] = useState<Invoice>(),
    [create, setCreate] = useState(false),
    [restore, setRestore] = useState(false),
    [search, setSearch] = useState(""),
    [ledger, setLedger] = useState<string>(),
    [dark, setDark] = useState(false),
    [menu, setMenu] = useState(false);
  const connected = store.currentMode() === "connected",
    summary = books.find((s) => s.id === book?.company.id),
    canPost = summary?.role !== "reviewer",
    owner = !connected || summary?.role === "owner";
  useEffect(() => {
    let active = true;
    const init = async () => {
      const p = new URLSearchParams(location.search);
      setDark(localStorage.getItem("cost.theme") === "dark");
      if (p.has("demo") && !connected) {
        const s = await store.sampleBook();
        location.replace(href(s.company.id, false));
        return;
      }
      const all = await store.listBooks();
      if (!active) return;
      setBooks(all);
      const id = p.get("book") || all[0]?.id;
      if (id) {
        const b = await store.getBook(id);
        if (active) setBook(b);
      }
    };
    init()
      .catch((e) => active && setError(msg(e)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [connected]);
  const start = (k: FormKind, id?: string) => {
    setInvoice(undefined);
    setInitial(id);
    setForm(k);
  };
  useEffect(() => {
    const listen = (e: KeyboardEvent) => {
      if (
        e.altKey &&
        e.key.toLowerCase() === "n" &&
        book &&
        !form &&
        !invoice &&
        canPost
      ) {
        e.preventDefault();
        start("sale");
      }
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [book, form, invoice, canPost]);
  const navigate = (v: View) => {
    setView(v);
    setSearch("");
    setLedger(undefined);
    setMenu(false);
  };
  const save = async (c: Command) => {
    if (!book) return;
    const b = await store.dispatch(book.company.id, c);
    setBook(b);
    setForm(undefined);
    if (c.type === "invoice") setInvoice(b.invoices.find((i) => i.id === c.id));
  };
  const openSample = async () => {
    try {
      go((await store.sampleBook()).company.id, false);
    } catch (e) {
      setError(msg(e));
    }
  };
  const active = book ? reports(book) : null;
  const status = (i: Invoice) =>
    book?.journals.some(
      (j) =>
        j.reverses === i.id &&
        (j.kind === "credit-note" || j.kind === "debit-note"),
    )
      ? "Returned"
      : book && isReversed(book, i.id)
        ? "Reversed"
        : book && outstanding(book, i.id) === 0
          ? "Settled"
          : book && outstanding(book, i.id) < i.total
            ? "Part paid"
            : i.dueDate && i.dueDate < today()
              ? "Overdue"
              : "Open";
  function table(items: Invoice[]) {
    return items.length ? (
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Document</th>
              <th>Party</th>
              <th>Date</th>
              <th>Status</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>
                  <button className="tablelink" onClick={() => setInvoice(i)}>
                    {i.number}
                  </button>
                </td>
                <td>{i.party}</td>
                <td>{niceDate(i.date)}</td>
                <td>
                  <span
                    className={
                      "pill " + status(i).toLowerCase().replace(" ", "-")
                    }
                  >
                    {status(i)}
                  </span>
                </td>
                <td className="num">{money(i.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <p className="empty">No documents match this view.</p>
    );
  }
  return (
    <div className={"app " + (dark ? "dark" : "")}>
      <a className="skip" href="#main">
        Skip to workspace
      </a>
      <aside className={"sidebar " + (menu ? "show" : "")}>
        <Brand />
        <div className="workspace-switch">
          <small>COMPANY</small>
          <select
            aria-label="Switch company"
            value={book?.company.id || ""}
            onChange={(e) =>
              e.target.value === "new"
                ? setCreate(true)
                : go(e.target.value, connected)
            }
          >
            {!book && <option value="">Select company</option>}
            {books.map((b) => (
              <option value={b.id} key={b.id}>
                {b.name}
              </option>
            ))}
            <option value="new">+ Create company</option>
          </select>
        </div>
        <div className="side-label">WORKSPACE</div>
        <nav>
          {views.map((v) => (
            <button
              key={v}
              className={view === v ? "selected" : ""}
              onClick={() => navigate(v)}
            >
              <Icon name={v} />
              {v}
            </button>
          ))}
          <a href="/connected">
            <Icon name="Connect" />
            COST Connect
          </a>
        </nav>
        <div className="side-bottom">
          <span className="live-dot" />{" "}
          {connected ? "Connected Edition" : "Local Edition"}
          <a href="/guide">Product guide ↗</a>
        </div>
      </aside>
      <main id="main" className="desk">
        <header className="topbar">
          <div className="row">
            <button
              className="mobile-only outline"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle navigation"
            >
              ☰
            </button>
            <span>Workspace</span>
            <b>/</b>
            <strong>{view}</strong>
          </div>
          <div className="row">
            {summary?.demo && <span className="badge">Sample company</span>}
            <button
              className="iconbtn"
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              onClick={() => {
                setDark(!dark);
                localStorage.setItem("cost.theme", dark ? "light" : "dark");
              }}
            >
              {dark ? "☀" : "◐"}
            </button>
          </div>
        </header>
        {error && (
          <p className="error" role="alert">
            {error} {connected && <a href="/connected">Connected account</a>}
          </p>
        )}
        {loading ? (
          <p className="empty" role="status">
            Opening your books…
          </p>
        ) : !book ? (
          <section className="onboard">
            <div className="eyebrow">COMPANY SETUP</div>
            <h1>Open your books.</h1>
            <p>
              Create a company to start with an empty ledger, or restore an
              encrypted backup from another device.
            </p>
            <div className="row">
              <button className="btn" onClick={() => setCreate(true)}>
                Create company ↗
              </button>
              {!connected && (
                <button className="outline" onClick={() => setRestore(true)}>
                  Restore backup
                </button>
              )}
            </div>
            {!connected && (
              <button className="textlink" onClick={openSample}>
                Explore the sample company →
              </button>
            )}
          </section>
        ) : (
          <div className="desk-body">
            <div className="page-head">
              <div>
                <div className="eyebrow">{book.company.name}</div>
                <h1>{view === "Overview" ? "Financial overview" : view}</h1>
              </div>
              {canPost &&
                ["Overview", "Sales", "Purchases", "Journals"].includes(
                  view,
                ) && (
                  <button
                    className="btn"
                    onClick={() =>
                      start(
                        view === "Purchases"
                          ? "purchase"
                          : view === "Journals"
                            ? "journal"
                            : "sale",
                      )
                    }
                  >
                    + &nbsp;
                    {view === "Purchases"
                      ? "New purchase"
                      : view === "Journals"
                        ? "New journal"
                        : "New invoice"}
                  </button>
                )}
            </div>
            {view === "Overview" && active && (
              <>
                <div className="kpis">
                  {[
                    ["Revenue", active.revenue, "Income earned", "IN"],
                    [
                      "Receivables",
                      active.receivables,
                      "Awaiting collection",
                      "AR",
                    ],
                    ["Payables", active.payables, "Due to suppliers", "AP"],
                    ["Cash & bank", active.cash, "Available balance", "CB"],
                  ].map(([k, v, s]) => (
                    <button key={k} onClick={() => navigate("Reports")}>
                      <div>
                        <span>{k}</span>
                      </div>
                      <strong>{money(Number(v))}</strong>
                      <label>{s}</label>
                    </button>
                  ))}
                </div>
                <div className="analysis">
                  <Trend book={book} />
                  <section className="balance-card">
                    <div className="eyebrow">BOOK POSITION</div>
                    <h2>Net profit</h2>
                    <strong>{money(active.profit)}</strong>
                    <div className="balance-bars">
                      <span
                        style={{
                          width:
                            (active.revenue + active.expenses > 0
                              ? Math.max(
                                  0,
                                  Math.min(
                                    100,
                                    (100 * active.revenue) /
                                      (active.revenue + active.expenses),
                                  ),
                                )
                              : 0) + "%",
                        }}
                      />
                    </div>
                    <p>
                      <i />
                      Revenue <b>{money(active.revenue)}</b>
                    </p>
                    <p>
                      <i />
                      Expenses <b>{money(active.expenses)}</b>
                    </p>
                    <button
                      className="textlink"
                      onClick={() => navigate("Reports")}
                    >
                      Financial reports →
                    </button>
                  </section>
                </div>
                <section className="panel">
                  <header>
                    <h2>Recent documents</h2>
                    <button
                      className="textlink"
                      onClick={() => navigate("Sales")}
                    >
                      Sales register →
                    </button>
                  </header>
                  {table(book.invoices.toReversed().slice(0, 6))}
                </section>
              </>
            )}
            {(view === "Sales" || view === "Purchases") && (
              <section className="panel">
                <header>
                  <label>
                    Find a document
                    <input
                      placeholder="Number or party name"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </label>
                  {canPost && (
                    <button
                      className="outline"
                      onClick={() =>
                        start(view === "Sales" ? "receipt" : "payment")
                      }
                    >
                      Record {view === "Sales" ? "receipt" : "payment"}
                    </button>
                  )}
                </header>
                <Register
                  key={view}
                  book={book}
                  kind={view === "Sales" ? "sale" : "purchase"}
                  search={search}
                  table={table}
                />
              </section>
            )}
            {view === "Journals" && (
              <section className="panel">
                <header>
                  <h2>Day book</h2>
                  {canPost && (
                    <button
                      className="outline"
                      onClick={() => start("opening")}
                    >
                      Opening balance
                    </button>
                  )}
                </header>
                <JournalRows
                  book={book}
                  reverse={canPost ? (id) => start("reverse", id) : undefined}
                />
              </section>
            )}
            {view === "Reports" && active && (
              <>
                <div className="tiles three">
                  {[
                    [
                      "Profit and loss",
                      "Revenue",
                      active.revenue,
                      "Expenses",
                      active.expenses,
                      "Net profit",
                      active.profit,
                    ],
                    [
                      "Balance sheet",
                      "Assets",
                      active.assets,
                      "Liabilities",
                      active.liabilities,
                      "Equity incl. earnings",
                      active.equity,
                    ],
                  ].map(([title, a, av, b, bv, c, cv]) => (
                    <section className="panel" key={title}>
                      <h2>{title}</h2>
                      {[
                        [a, av],
                        [b, bv],
                        [c, cv],
                      ].map(([k, v]) => (
                        <div className="paper-line" key={k}>
                          {k}
                          <strong>{money(Number(v))}</strong>
                        </div>
                      ))}
                    </section>
                  ))}
                </div>
                <section className="panel">
                  <header>
                    <button
                      className="outline"
                      onClick={() =>
                        download(
                          new Blob(
                            [
                              encodeCsv([
                                [
                                  "Account",
                                  "Name",
                                  "Debit (paise)",
                                  "Credit (paise)",
                                ],
                                ...active.trialBalance.map((a) => [
                                  a.code,
                                  a.name,
                                  a.debit,
                                  a.credit,
                                ]),
                              ]),
                            ],
                            { type: "text/csv" },
                          ),
                          "trial-balance.csv",
                        )
                      }
                    >
                      Export trial balance CSV
                    </button>
                    <h2>
                      {ledger ? "General ledger · " + ledger : "Trial balance"}
                    </h2>
                    {ledger ? (
                      <button
                        className="outline"
                        onClick={() => setLedger(undefined)}
                      >
                        All accounts
                      </button>
                    ) : (
                      canPost && (
                        <button
                          className="outline"
                          onClick={() => start("account")}
                        >
                          Create account
                        </button>
                      )
                    )}
                  </header>
                  {ledger ? (
                    <JournalRows book={book} account={ledger} />
                  ) : (
                    <div className="scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Account</th>
                            <th className="num">Debit</th>
                            <th className="num">Credit</th>
                          </tr>
                        </thead>
                        <tbody>
                          {active.trialBalance.map((a) => (
                            <tr key={a.code}>
                              <td>
                                <button
                                  className="tablelink"
                                  onClick={() => setLedger(a.code)}
                                >
                                  {a.code} · {a.name}
                                </button>
                              </td>
                              <td className="num">{money(a.debit)}</td>
                              <td className="num">{money(a.credit)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <th>Total</th>
                            <th className="num">{money(active.totalDebit)}</th>
                            <th className="num">{money(active.totalCredit)}</th>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}
            {view === "Banking" && (
              <Banking
                book={book}
                canPost={canPost}
                post={async (c) =>
                  setBook(await store.dispatch(book.company.id, c))
                }
                batch={async (cs) =>
                  setBook(await store.dispatchBatch(book.company.id, cs))
                }
              />
            )}
            {view === "Inventory" && (
              <Stock
                book={book}
                canPost={canPost}
                post={async (c) =>
                  setBook(await store.dispatch(book.company.id, c))
                }
              />
            )}
            {view === "Settings" && (
              <section className="panel">
                <h2>Company settings</h2>
                <p>
                  {book.company.name} · Registration state{" "}
                  {book.company.stateCode} · INR
                </p>
                <p>Closed through {book.lockedThrough || "—"}</p>
                {owner && (
                  <button className="outline" onClick={() => start("lock")}>
                    Close a period
                  </button>
                )}
                <hr />
                {canPost && (
                  <ImportCsv
                    book={book}
                    type="journal"
                    commit={async (cs) =>
                      setBook(await store.dispatchBatch(book.company.id, cs))
                    }
                  />
                )}
                <hr />
                {canPost && (
                  <Legacy
                    book={book}
                    commit={async (cs) =>
                      setBook(await store.dispatchBatch(book.company.id, cs))
                    }
                  />
                )}
                <hr />
                {owner && <Audit book={book} />}
                <hr />
                {owner && <Backup id={book.company.id} />}
                <div className="row">
                  {!connected && (
                    <button
                      className="outline"
                      onClick={() => setRestore(true)}
                    >
                      Restore backup
                    </button>
                  )}
                  <button className="outline" onClick={() => setCreate(true)}>
                    Create another company
                  </button>
                </div>
                <p className="muted">
                  Local books live in this browser profile. Keep an encrypted
                  backup somewhere independent of this device.
                </p>
                <a className="textlink" href="/guide">
                  Installation and recovery guide ↗
                </a>
              </section>
            )}
          </div>
        )}
      </main>
      {create && (
        <Modal title="Create a company" close={() => setCreate(false)}>
          <Create connected={connected} />
        </Modal>
      )}
      {restore && (
        <Modal title="Restore a backup" close={() => setRestore(false)}>
          <Restore />
        </Modal>
      )}
      {form && book && (
        <Modal title={titles[form]} close={() => setForm(undefined)}>
          <Posting book={book} kind={form} initial={initial} save={save} />
        </Modal>
      )}
      {invoice && book && (
        <Modal title={invoice.number} close={() => setInvoice(undefined)}>
          <div className="printdoc">
            {book.journals
              .filter((j) => j.reverses === invoice.id)
              .map((j) => (
                <p key={j.id}>
                  <b>
                    {j.kind} · {j.memo}
                  </b>{" "}
                  · {j.date}
                </p>
              ))}
            <div className="eyebrow">
              {invoice.kind === "sale" ? "Sales invoice" : "Purchase bill"} ·{" "}
              {status(invoice)}
            </div>
            <h2>{book.company.name}</h2>
            <p>
              {book.company.address} {book.company.gstin}
            </p>
            <p>
              {invoice.kind === "sale" ? "Billed to" : "Supplier"}{" "}
              <b>{invoice.party}</b> {invoice.partyGstin} {invoice.partyAddress}
            </p>
            <p>
              {niceDate(invoice.date)}
              {invoice.dueDate ? " · Due " + niceDate(invoice.dueDate) : ""}
            </p>
            <p>
              Supplier state {invoice.supplierState} · Place of supply{" "}
              {invoice.supplyState}
              {invoice.reference ? " · Ref " + invoice.reference : ""}
            </p>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Item / HSN</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>GST %</th>
                    <th className="num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lines.map((l, i) => (
                    <tr key={i}>
                      <td>
                        {l.description} {l.hsn}
                      </td>
                      <td>{l.quantityMilli / 1000}</td>
                      <td>{money(l.unitPrice)}</td>
                      <td>{l.gstBps / 100}</td>
                      <td className="num">{money(l.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {[
              ["Taxable", invoice.taxable],
              ["CGST", invoice.cgst],
              ["SGST / UTGST", invoice.sgst],
              ["IGST", invoice.igst],
              ["Total", invoice.total],
              ["Outstanding", outstanding(book, invoice.id)],
            ].map(([k, v]) => (
              <div className="paper-line" key={k}>
                {k}
                <strong>{money(Number(v))}</strong>
              </div>
            ))}
          </div>
          <div className="row noprint">
            <button className="outline" onClick={() => window.print()}>
              Print / save PDF
            </button>
            {canPost &&
              !isReversed(book, invoice.id) &&
              outstanding(book, invoice.id) === invoice.total && (
                <button
                  className="outline"
                  onClick={() => start("return", invoice.id)}
                >
                  {invoice.kind === "sale"
                    ? "Issue credit note"
                    : "Issue debit note"}
                </button>
              )}
            {canPost && outstanding(book, invoice.id) > 0 && (
              <button
                className="btn"
                onClick={() =>
                  start(
                    invoice.kind === "sale" ? "receipt" : "payment",
                    invoice.id,
                  )
                }
              >
                Record {invoice.kind === "sale" ? "receipt" : "payment"}
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
function Trend({ book }: { book: Book }) {
  const [months, setMonths] = useState(6);
  const rows = Array.from({ length: months }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - months + 1 + i);
    const range = monthRange(d.getFullYear(), d.getMonth() + 1);
    const r = reports(book, range.to, range.from);
    return {
      label: d.toLocaleString("en", { month: "short" }),
      revenue: r.revenue,
      expense: r.expenses,
    };
  });
  const values = rows.flatMap((r) => [r.revenue, r.expense]);
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values);
  const span = Math.max(1, high - low);
  const bar = (value: number) => ({
    height: (Math.abs(value) / span) * 94 + "%",
    bottom: ((Math.min(value, 0) - low) / span) * 94 + "%",
  });
  return (
    <section className="panel trend">
      <header>
        <div>
          <div className="eyebrow">PERFORMANCE</div>
          <h2>Income & expenses</h2>
        </div>
        <select
          aria-label="Chart period"
          value={months}
          onChange={(e) => setMonths(Number(e.target.value))}
        >
          <option value="6">6 months</option>
          <option value="3">3 months</option>
          <option value="12">12 months</option>
        </select>
      </header>
      <div className="chart" aria-label="Monthly income and expenses">
        {rows.map((r, i) => (
          <div className="month" key={i}>
            <div
              className="bars"
              title={
                r.label +
                ": " +
                money(r.revenue) +
                " revenue, " +
                money(r.expense) +
                " expenses"
              }
            >
              <i style={bar(r.revenue)} />
              <i style={bar(r.expense)} />
            </div>
            <small>{r.label}</small>
          </div>
        ))}
      </div>
      <div className="legend">
        <span>● Revenue</span>
        <span>● Expenses</span>
        <details>
          <summary>View data</summary>
          {rows.map((r, i) => (
            <p key={i}>
              {r.label}: {money(r.revenue)} / {money(r.expense)}
            </p>
          ))}
        </details>
      </div>
    </section>
  );
}
function JournalRows({
  book,
  account,
  reverse,
}: {
  book: Book;
  account?: string;
  reverse?: (id: string) => void;
}) {
  const js = book.journals
    .filter((j) => !account || j.lines.some((l) => l.account === account))
    .toReversed();
  return js.length ? (
    <div>
      {js.slice(0, 200).map((j) => (
        <details className="journal" key={j.id}>
          <summary>
            <span>
              {niceDate(j.date)} · {j.kind}
            </span>
            <b>{j.memo}</b>
          </summary>
          {j.lines.map((l, i) => (
            <div className="paper-line" key={i}>
              {book.accounts.find((a) => a.code === l.account)?.name}
              <b>
                {l.debit ? "Dr " : "Cr "}
                {money(l.debit || l.credit)}
              </b>
            </div>
          ))}
          {reverse && !j.reverses && !isReversed(book, j.id) && (
            <button className="outline" onClick={() => reverse(j.id)}>
              Reverse entry
            </button>
          )}
        </details>
      ))}
    </div>
  ) : (
    <p className="empty">No posted entries yet.</p>
  );
}
function Create({ connected }: { connected: boolean }) {
  const [state, setState] = useState("27"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const fields = new FormData(e.currentTarget),
        gstin = String(fields.get("gstin") || "")
          .trim()
          .toUpperCase(),
        address = String(fields.get("address") || "").trim();
      const b = await store.newBook({
        name: String(fields.get("name")).trim(),
        stateCode: state,
        ...(gstin ? { gstin } : {}),
        ...(address ? { address } : {}),
      });
      go(b.company.id, connected);
    } catch (e) {
      setError(msg(e));
      setBusy(false);
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>
        Company name
        <input name="name" required autoFocus maxLength={160} />
      </label>
      <label>
        Registration state
        <StateSelect value={state} onChange={setState} />
      </label>
      <label>
        Registered address (optional)
        <input name="address" maxLength={400} />
      </label>
      <label>
        Company GSTIN (optional)
        <input name="gstin" maxLength={15} />
      </label>
      <p>Currency · Indian rupee (INR)</p>
      {error && <p role="alert">{error}</p>}
      <button className="btn" disabled={busy}>
        Create company
      </button>
    </form>
  );
}
function Backup({ id }: { id: string }) {
  const [result, setResult] = useState("");
  return (
    <form
      className="form"
      onSubmit={async (e) => {
        e.preventDefault();
        const pass = String(new FormData(e.currentTarget).get("pass"));
        try {
          download(
            await store.exportBackup(id, pass),
            "COST-" + id + "-" + today() + ".costbk",
          );
          setResult("Backup file created.");
        } catch (e) {
          setResult(msg(e));
        }
      }}
    >
      <h3>Encrypted backup</h3>
      <label>
        Backup passphrase
        <input
          type="password"
          name="pass"
          minLength={12}
          required
          autoComplete="new-password"
        />
      </label>
      <button className="btn">Export backup</button>
      <p role="status">{result}</p>
    </form>
  );
}
function Restore() {
  const [preview, setPreview] = useState<Archive>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          if (preview) {
            const { localRestore } = await import("../src/storage/local");
            go((await localRestore(preview)).company.id, false);
          } else {
            const f = new FormData(e.currentTarget);
            setPreview(
              await unseal(f.get("file") as File, String(f.get("pass"))),
            );
          }
        } catch (e) {
          setError(msg(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      {preview ? (
        <p>
          Restore <b>{preview.book.company.name}</b> with{" "}
          {preview.book.journals.length} journal entries and{" "}
          {preview.book.invoices.length} invoices to this device.
        </p>
      ) : (
        <>
          <label>
            Backup file
            <input required type="file" name="file" accept=".costbk" />
          </label>
          <label>
            Passphrase
            <input type="password" required name="pass" autoComplete="off" />
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="btn" disabled={busy}>
        {preview ? "Restore company" : "Preview backup"}
      </button>
    </form>
  );
}
