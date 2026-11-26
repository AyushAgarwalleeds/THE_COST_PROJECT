import {
  applyCommand,
  createBook,
  type Book,
  type Command,
  type Company,
} from "../domain/index.ts";
import { type Archive } from "./backup.ts";
type Row = Archive & { id: string };
export interface Summary {
  id: string;
  name: string;
  demo: boolean;
  role?: string;
}
let opening: Promise<IDBDatabase> | undefined;
function db() {
  if (!opening)
    opening = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("cost-local", 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore("books", { keyPath: "id" });
        req.result.createObjectStore("directory", { keyPath: "id" });
        req.result.createObjectStore("drafts");
      };
      req.onsuccess = () => {
        const database = req.result;
        database.onversionchange = () => {
          database.close();
          opening = undefined;
        };
        resolve(database);
      };
      req.onerror = () => {
        opening = undefined;
        reject(req.error);
      };
      req.onblocked = () => {
        opening = undefined;
        reject(new Error("Close other COST tabs and try again."));
      };
    });
  return opening;
}
async function read<T>(store: string, key?: string): Promise<T> {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(store),
      source = tx.objectStore(store);
    const req = key === undefined ? source.getAll() : source.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export function localList() {
  return read<Summary[]>("directory");
}
export async function archive(id: string) {
  const row = await read<Row | undefined>("books", id);
  if (!row) throw new Error("Company does not exist on this device.");
  return row;
}
async function change(id: string, apply: (old: Row | undefined) => Archive) {
  const database = await db();
  return new Promise<Book>((resolve, reject) => {
    const tx = database.transaction(["books", "directory"], "readwrite"),
      books = tx.objectStore("books");
    let result: Book, error: unknown;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () =>
      reject(
        error || tx.error || new Error("Storage transaction interrupted."),
      );
    const lookup = books.get(id);
    lookup.onsuccess = () => {
      try {
        const old: Row | undefined = lookup.result;
        const next = apply(old);
        result = next.book;
        if (old === next) return;
        books.put({ ...next, id });
        tx.objectStore("directory").put({
          id,
          name: result.company.name,
          demo: next.demo,
        });
      } catch (e) {
        error = e;
        tx.abort();
      }
    };
  });
}
export const localCreate = (data: Omit<Company, "id">) => {
  const book = createBook({ ...data, id: crypto.randomUUID() });
  return change(book.company.id, () => ({ book, demo: false, audit: [] }));
};
export const localPost = (id: string, c: Command) => localBatch(id, [c]);
export const localBatch = (id: string, commands: Command[]) =>
  change(id, (old) => {
    if (!old) throw new Error("Company does not exist.");
    let book = old.book;
    const audit = [...old.audit];
    for (const c of commands) {
      const next = applyCommand(book, c);
      if (next !== book)
        audit.push({
          id: c.id,
          actor: "local-device",
          at: new Date().toISOString(),
        });
      book = next;
    }
    return book === old.book ? old : { ...old, book, audit };
  });
export function localRestore(data: Archive) {
  return change(data.book.company.id, (old) => {
    if (old)
      throw new Error(
        "This company already exists here. Restore to a fresh browser profile to keep both records intact.",
      );
    return data;
  });
}
export async function draft<T>(
  key: string,
  value?: T | null,
): Promise<T | undefined> {
  if (value === undefined) return read<T | undefined>("drafts", key);
  const database = await db();
  await new Promise<void>((resolve, reject) => {
    const tx = database.transaction("drafts", "readwrite");
    if (value === null) tx.objectStore("drafts").delete(key);
    else tx.objectStore("drafts").put(value, key);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}
export function sampleBook() {
  const id = "cost-demo-v1";
  return change(id, (old) => {
    if (old) return old;
    let book = createBook({ id, name: "Form & Field Studio", stateCode: "27" });
    const now = new Date();
    const day = (offset: number) => {
      const d = new Date(now);
      d.setDate(d.getDate() - offset);
      return d.toISOString().slice(0, 10);
    };
    const entries: [number, string, number, "sale" | "purchase"][] = [
      [86, "Morrow House", 48000, "sale"],
      [77, "Clay & Co.", 14200, "purchase"],
      [66, "The Linen Room", 62000, "sale"],
      [55, "Northlight Design", 32500, "sale"],
      [42, "Paperworks", 18500, "purchase"],
      [36, "Morrow House", 72000, "sale"],
      [22, "Studio Parallel", 54000, "sale"],
      [16, "Assembly Press", 24000, "purchase"],
      [8, "Northlight Design", 83500, "sale"],
      [2, "The Linen Room", 46000, "sale"],
    ];
    for (const [index, [offset, party, value, kind]] of entries.entries()) {
      const cmd: Command = {
        id: "sample-" + index,
        type: "invoice",
        kind,
        date: day(offset),
        dueDate: day(offset - 30),
        party,
        supplyState: "27",
        ...(kind === "purchase"
          ? { supplierState: "27", reference: "SUP-" + index, claimItc: true }
          : {}),
        lines: [
          {
            description:
              kind === "sale" ? "Design services" : "Studio supplies",
            quantityMilli: 1000,
            unitPrice: value * 100,
            gstBps: 1800,
          },
        ],
      };
      book = applyCommand(book, cmd);
      if (index < 6) {
        const inv = book.invoices.at(-1)!;
        book = applyCommand(book, {
          id: "settle-" + index,
          date: day(offset - 3),
          type: "settlement",
          kind: kind === "sale" ? "receipt" : "payment",
          party,
          amount: inv.total,
          allocations: [{ invoiceId: inv.id, amount: inv.total }],
          channel: "bank",
        });
      }
    }
    return {
      book,
      demo: true,
      audit: book.commands.map((c) => ({
        id: c.id,
        actor: "sample-seed",
        at: c.date + "T12:00:00Z",
      })),
    };
  });
}
