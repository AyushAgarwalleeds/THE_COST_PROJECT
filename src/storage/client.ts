import type { Book, Command, Company } from "../domain/index.ts";
import {
  archive,
  localBatch,
  localCreate,
  localList,
  localPost,
  localRestore,
  type Summary,
} from "./local.ts";
import { seal, unseal, type Archive } from "./backup.ts";
export { sampleBook, draft } from "./local.ts";
export const currentMode = () =>
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).get("mode") === "connected"
    ? "connected"
    : "local";
export async function api<T>(op: string, data?: unknown): Promise<T> {
  const response = await fetch("/api/v1/" + op, {
    method: data === undefined ? "GET" : "POST",
    headers: data === undefined ? {} : { "content-type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed.");
  return result;
}
export const listBooks = () =>
  currentMode() === "local" ? localList() : api<Summary[]>("books");
export const getBook = async (id: string) =>
  currentMode() === "local"
    ? (await archive(id)).book
    : api<Book>("book", { id });
export const newBook = (data: Omit<Company, "id">) =>
  currentMode() === "local" ? localCreate(data) : api<Book>("create", data);
export const dispatch = (id: string, command: Command) =>
  currentMode() === "local"
    ? localPost(id, command)
    : api<Book>("post", { id, command });
export const dispatchBatch = (id: string, commands: Command[]) =>
  currentMode() === "local"
    ? localBatch(id, commands)
    : api<Book>("import", { id, commands });
export const exportBackup = async (id: string, password: string) =>
  seal(
    currentMode() === "local"
      ? await archive(id)
      : await api<Archive>("archive", { id }),
    password,
  );
export const restoreBackup = async (file: Blob, password: string) =>
  localRestore(await unseal(file, password));
