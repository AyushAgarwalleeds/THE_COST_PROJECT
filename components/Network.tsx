"use client";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "../src/storage/client";
import type { Summary } from "../src/storage/local";
import type { Book, Company, Invoice } from "../src/domain/types";
import { money } from "./format";
type Exchange = {
  id: string;
  receiver: string;
  sender: string;
  status: string;
  digest: string;
  expires_at: string;
  reason: string | null;
  snapshot: { seller: Company; invoice: Invoice };
};
type Member = { user_id: string; role: string; expires_at?: string };
type Activity = {
  kind: string;
  actor: string;
  recorded_at: string;
  detail: { text?: string };
};
export default function Network({
  reviewerOnly = false,
}: {
  reviewerOnly?: boolean;
}) {
  const [configured, setConfigured] = useState<boolean>(),
    [me, setMe] = useState(""),
    [all, setAll] = useState<Summary[]>([]),
    [id, setId] = useState(""),
    [error, setError] = useState(""),
    [info, setInfo] = useState(""),
    [busy, setBusy] = useState(false),
    [signup, setSignup] = useState(false);
  const [book, setBook] = useState<Book>(),
    [ex, setEx] = useState<Exchange[]>([]),
    [members, setMembers] = useState<Member[]>([]),
    [activity, setActivity] = useState<Activity[]>([]),
    [version, refresh] = useState(0);
  useEffect(() => {
    api<{ connectedConfigured: boolean }>("health")
      .then((s) => {
        setConfigured(s.connectedConfigured);
        if (s.connectedConfigured)
          api<{ id: string }>("me")
            .then((u) => setMe(u.id))
            .catch(() => {});
      })
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (me)
      api<Summary[]>("books")
        .then((bs) => {
          const visible = reviewerOnly
            ? bs.filter((b) => b.role === "reviewer")
            : bs;
          setAll(visible);
          setId((v) => v || visible[0]?.id || "");
        })
        .catch((e) => setError(e.message));
  }, [me, reviewerOnly]);
  const role = all.find((b) => b.id === id)?.role;
  useEffect(() => {
    let live = true;
    setBook(undefined);
    setEx([]);
    setMembers([]);
    setActivity([]);
    if (id && me)
      Promise.all([
        api<Book>("book", { id }),
        api<Exchange[]>("exchange", { id }),
        api<Activity[]>("activity", { id }),
        role === "owner"
          ? api<Member[]>("members", { id })
          : Promise.resolve([]),
      ])
        .then(([b, x, a, m]) => {
          if (live) {
            setBook(b);
            setEx(x);
            setActivity(a);
            setMembers(m);
          }
        })
        .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [id, me, role, version]);
  async function run(job: () => Promise<void>) {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await job();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }
  const command =
    (op: string, extra: Record<string, unknown> = {}) =>
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.currentTarget));
      void run(async () => {
        await api(op, { ...data, ...extra, id });
        refresh((v) => v + 1);
        setInfo("Saved.");
      });
    };
  return (
    <div className="connect">
      <div className="eyebrow">CONNECTED EDITION</div>
      <h1>
        {reviewerOnly
          ? "Accountant workspace"
          : role === "reviewer"
            ? "Client review"
            : "Connected workspace"}
      </h1>
      {configured === undefined && !error && (
        <p role="status">Checking service…</p>
      )}
      {configured === false && (
        <section className="panel">
          <h2>Set up Connected Edition</h2>
          <p>
            This installation currently runs Local Edition. Configure
            PostgreSQL, the application origin and verified-email authentication
            to enable shared company books.
          </p>
          <a className="btn" href="/workspace">
            Open local books →
          </a>
        </section>
      )}
      {configured && !me && (
        <section className="panel">
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const v = Object.fromEntries(new FormData(e.currentTarget));
              void run(async () => {
                if (signup) {
                  const s = await api<{ message: string }>("signup", v);
                  setInfo(s.message);
                  setSignup(false);
                } else setMe((await api<{ id: string }>("login", v)).id);
              });
            }}
          >
            <h2>{signup ? "Create an account" : "Sign in"}</h2>
            <label>
              Email
              <input
                required
                type="email"
                name="email"
                autoComplete="username"
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
              />
            </label>
            <button className="btn" disabled={busy}>
              {signup ? "Register" : "Sign in"}
            </button>
            <button
              type="button"
              className="textlink"
              onClick={() => setSignup(!signup)}
            >
              {signup ? "Back to sign in" : "Register an account"}
            </button>
          </form>
        </section>
      )}
      {me && (
        <>
          <div className="panel">
            <header>
              <h2>{reviewerOnly ? "Authorised clients" : "Company access"}</h2>
              <button
                className="outline"
                onClick={() =>
                  run(async () => {
                    await api("logout", {});
                    location.reload();
                  })
                }
              >
                Sign out
              </button>
            </header>
            <p>
              Your account ID <code>{me}</code>
            </p>
            <div className="row">
              <a className="textlink" href="/workspace?mode=connected">
                Manage connected companies ↗
              </a>
              <a className="textlink" href="/accountant">
                Accountant workspace ↗
              </a>
            </div>
            {all.length > 0 && (
              <label>
                Company or client
                <select value={id} onChange={(e) => setId(e.target.value)}>
                  {all.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} · {b.role}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {book && (
            <>
              <section className="panel">
                <header>
                  <div>
                    <div className="eyebrow">{role}</div>
                    <h2>{book.company.name}</h2>
                  </div>
                  <a
                    className="btn small"
                    href={"/workspace?mode=connected&book=" + id}
                  >
                    Open books ↗
                  </a>
                </header>
                <p>
                  Business ID <code>{id}</code>
                </p>
              </section>
              {role === "owner" && (
                <section className="panel">
                  <h2>People & permissions</h2>
                  {members.map((m) => (
                    <div className="paper-line" key={m.user_id}>
                      <code>{m.user_id}</code>
                      <span>
                        {m.role}
                        {m.expires_at
                          ? " · " + String(m.expires_at).slice(0, 10)
                          : ""}
                      </span>
                      {m.role !== "owner" && (
                        <form
                          onSubmit={command("revoke", { userId: m.user_id })}
                        >
                          <button className="outline" disabled={busy}>
                            Revoke
                          </button>
                        </form>
                      )}
                    </div>
                  ))}
                  <details>
                    <summary>Grant time-limited access</summary>
                    <form className="form" onSubmit={command("grant")}>
                      <label>
                        Verified recipient account ID
                        <input name="userId" required />
                      </label>
                      <label>
                        Role
                        <select name="role">
                          <option value="reviewer">
                            Reviewer · all books and review notes
                          </option>
                          <option value="bookkeeper">
                            Bookkeeper · read and post
                          </option>
                        </select>
                      </label>
                      <label>
                        Expiry (00:00 UTC)
                        <input required type="date" name="expiry" />
                      </label>
                      <button className="btn" disabled={busy}>
                        Grant access
                      </button>
                    </form>
                  </details>
                  <details>
                    <summary>Authorise an invoice sender</summary>
                    <form className="form" onSubmit={command("allow")}>
                      <label>
                        Partner business ID
                        <input name="partner" required />
                      </label>
                      <button className="btn" disabled={busy}>
                        Allow sender
                      </button>
                    </form>
                  </details>
                </section>
              )}
              <section className="panel">
                <h2>Document exchange</h2>
                {role !== "reviewer" && (
                  <details>
                    <summary>Send a sales invoice</summary>
                    <form className="form" onSubmit={command("send")}>
                      <label>
                        Sales invoice
                        <select name="invoiceId" required>
                          {book.invoices
                            .filter((i) => i.kind === "sale")
                            .map((i) => (
                              <option key={i.id} value={i.id}>
                                {i.number} · {i.party}
                              </option>
                            ))}
                        </select>
                      </label>
                      <label>
                        Recipient business ID
                        <input required name="partner" />
                      </label>
                      <button className="btn" disabled={busy}>
                        Send snapshot
                      </button>
                    </form>
                  </details>
                )}
                {ex.length === 0 && <p>No shared documents.</p>}
                {ex.map((x) => (
                  <details className="journal" key={x.id}>
                    <summary>
                      {x.receiver === id ? "Received" : "Sent"} ·{" "}
                      {x.snapshot.invoice.number} ·{" "}
                      {money(x.snapshot.invoice.total)} · {x.status}
                    </summary>
                    <p>
                      From {x.snapshot.seller.name} to{" "}
                      {x.snapshot.invoice.party} · {x.snapshot.invoice.date}
                    </p>
                    {x.snapshot.invoice.lines.map((l, i) => (
                      <div className="paper-line" key={i}>
                        {l.description} · {l.quantityMilli / 1000} ×{" "}
                        {money(l.unitPrice)} <b>{money(l.total)}</b>
                      </div>
                    ))}
                    <p>
                      Total GST{" "}
                      {money(
                        x.snapshot.invoice.total - x.snapshot.invoice.taxable,
                      )}{" "}
                      · Place of supply {x.snapshot.invoice.supplyState}
                    </p>
                    <p>
                      Snapshot SHA-256 <code>{x.digest}</code>
                    </p>
                    {x.status === "accepted" && (
                      <div className="row">
                        {role === "owner" &&
                          [true, false].map((allow) => (
                            <form
                              key={String(allow)}
                              onSubmit={command("consent", {
                                exchangeId: x.id,
                                allow,
                              })}
                            >
                              <button className="outline" disabled={busy}>
                                {allow
                                  ? "Share outstanding balance"
                                  : "Withdraw sharing"}
                              </button>
                            </form>
                          ))}
                        <button
                          className="outline"
                          onClick={() =>
                            run(async () => {
                              const r = await api<{
                                shared: boolean;
                                seller: number;
                                buyer: number;
                              }>("balances", { id, exchangeId: x.id });
                              setInfo(
                                r.shared
                                  ? "Seller outstanding " +
                                      money(r.seller) +
                                      " · buyer outstanding " +
                                      money(r.buyer)
                                  : "Both owners must consent before balances can be compared.",
                              );
                            })
                          }
                        >
                          Compare balances
                        </button>
                      </div>
                    )}
                    {x.reason && <p>Reason · {x.reason}</p>}
                    {x.receiver === id &&
                      x.status === "sent" &&
                      role !== "reviewer" && (
                        <>
                          <form
                            className="form"
                            onSubmit={(e) => {
                              e.preventDefault();
                              const itc = new FormData(e.currentTarget).has(
                                "itc",
                              );
                              void run(async () => {
                                await api("decide", {
                                  id,
                                  exchangeId: x.id,
                                  decision: "accept",
                                  claimItc: itc,
                                });
                                refresh((v) => v + 1);
                                setInfo("Purchase posted.");
                              });
                            }}
                          >
                            <label className="check">
                              <input type="checkbox" name="itc" /> Input tax
                              credit is eligible (accepted lines post to
                              purchases)
                            </label>
                            <button className="btn" disabled={busy}>
                              Accept and post purchase
                            </button>
                          </form>
                          <form
                            className="form"
                            onSubmit={command("decide", {
                              exchangeId: x.id,
                              decision: "reject",
                            })}
                          >
                            <label>
                              Rejection reason
                              <input name="reason" required />
                            </label>
                            <button className="outline" disabled={busy}>
                              Reject invoice
                            </button>
                          </form>
                        </>
                      )}
                  </details>
                ))}
              </section>
              <section className="panel">
                <h2>Review notes & activity</h2>
                <form className="form" onSubmit={command("review")}>
                  <label>
                    Review note
                    <input name="note" required maxLength={1000} />
                  </label>
                  <button className="outline" disabled={busy}>
                    Add note
                  </button>
                </form>
                {activity.map((a, i) => (
                  <div className="paper-line" key={i}>
                    <span>
                      {a.kind} ·{" "}
                      {a.detail.text || String(a.recorded_at).slice(0, 10)}
                    </span>
                    <code>{a.actor}</code>
                  </div>
                ))}
              </section>
            </>
          )}
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {info && <p role="status">{info}</p>}
    </div>
  );
}
