"use client";
import { useEffect, useState, type ReactNode } from "react";
import type { Book, Invoice } from "../src/domain/types";
import { api, currentMode } from "../src/storage/client";
const size = 40;
export default function Register({
  book,
  kind,
  search,
  table,
}: {
  book: Book;
  kind: "sale" | "purchase";
  search: string;
  table: (rows: Invoice[]) => ReactNode;
}) {
  const [page, setPage] = useState(0),
    [query, setQuery] = useState(search),
    [remote, setRemote] = useState<{
      page: number;
      query: string;
      ids: string[];
    }>(),
    [error, setError] = useState("");
  const connected = currentMode() === "connected";
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search);
      setPage(0);
    }, 180);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => {
    let live = true;
    if (connected) {
      setError("");
      setRemote(undefined);
      api<string[]>("register", {
        id: book.company.id,
        kind,
        search: query,
        offset: page * size,
        revision: book.commands.length,
      })
        .then((ids) => {
          if (live) setRemote({ page, query, ids });
        })
        .catch((e) => {
          if (live) setError(e.message);
        });
    }
    return () => {
      live = false;
    };
  }, [page, query, connected, kind, book.company.id, book.commands.length]);
  let entries: Invoice[] = [];
  if (connected) {
    const ids = remote?.ids || [];
    const index = new Map(book.invoices.map((i) => [i.id, i]));
    entries = ids.map((id) => index.get(id)).filter((v): v is Invoice => !!v);
  } else
    entries = book.invoices
      .toReversed()
      .filter(
        (i) =>
          i.kind === kind &&
          (i.party + " " + i.number)
            .toLowerCase()
            .includes(query.toLowerCase()),
      )
      .slice(page * size, page * size + size + 1);
  return (
    <>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : connected && !remote ? (
        <p role="status">Loading register…</p>
      ) : (
        table(entries.slice(0, size))
      )}
      <div className="row">
        <button
          className="outline"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <small>Page {page + 1}</small>
        <button
          className="outline"
          disabled={entries.length <= size}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}
