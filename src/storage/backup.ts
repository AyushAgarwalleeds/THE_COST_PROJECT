import { restoreBook, type Book } from "../domain/index.ts";
import { ensure, record } from "../domain/validation.ts";
const magic = new TextEncoder().encode("COSTBK01");
const maxSize = 16 * 1024 * 1024;
const iterations = 600_000;
async function derive(passphrase: string, salt: Uint8Array<ArrayBuffer>) {
  ensure(
    typeof passphrase === "string" &&
      passphrase.length >= 12 &&
      passphrase.length <= 1024,
    "Use a backup passphrase of 12–1024 characters.",
  );
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export interface Audit {
  id: string;
  actor: string;
  at: string;
}
export interface Archive {
  book: Book;
  audit: Audit[];
  demo: boolean;
}
function verifyAudit(book: Book, audit: unknown): asserts audit is Audit[] {
  ensure(
    Array.isArray(audit) && audit.length === book.commands.length,
    "Audit record count is inconsistent.",
  );
  audit.forEach((a, i) => {
    record(a);
    ensure(
      a.id === book.commands[i].id &&
        typeof a.actor === "string" &&
        a.actor.length > 0 &&
        a.actor.length <= 160 &&
        typeof a.at === "string" &&
        Number.isFinite(Date.parse(a.at)),
      "Invalid audit history.",
    );
  });
}
export async function seal({ book, audit, demo }: Archive, password: string) {
  verifyAudit(book, audit);
  const payload = new TextEncoder().encode(
    JSON.stringify({
      version: 1,
      company: book.company,
      commands: book.commands,
      audit,
      demo,
    }),
  );
  ensure(
    payload.byteLength + 52 <= maxSize,
    "Book exceeds the supported backup size.",
  );
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: magic },
    key,
    payload,
  );
  return new Blob([magic, salt, iv, encrypted], {
    type: "application/octet-stream",
  });
}
export async function unseal(blob: Blob, password: string): Promise<Archive> {
  ensure(
    blob.size >= 52 && blob.size <= maxSize,
    "Choose a COST backup smaller than 16 MiB.",
  );
  const bytes = new Uint8Array(await blob.arrayBuffer());
  ensure(
    magic.every((v, i) => bytes[i] === v),
    "Unknown backup format.",
  );
  const key = await derive(password, bytes.slice(8, 24));
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes.slice(24, 36), additionalData: magic },
      key,
      bytes.slice(36),
    );
  } catch {
    throw new Error(
      "Backup authentication failed. Check the passphrase and file.",
    );
  }
  const data = JSON.parse(new TextDecoder().decode(plain));
  record(data);
  const book = restoreBook({
    version: data.version,
    company: data.company,
    commands: data.commands,
  });
  verifyAudit(book, data.audit);
  ensure(typeof data.demo === "boolean", "Invalid company metadata.");
  return { book, audit: data.audit, demo: data.demo };
}
