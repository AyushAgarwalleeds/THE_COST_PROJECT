export const money = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: v % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(v / 100);
export function today() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
export function scaled(text: string, places = 2) {
  const parsed = text.trim().match(/^(\d+)(?:\.(\d+))?$/);
  if (!parsed || (parsed[2]?.length || 0) > places)
    throw Error(
      "Enter a positive decimal with up to " + places + " decimal places.",
    );
  const n = Number(
    BigInt(parsed[1]) * 10n ** BigInt(places) +
      BigInt((parsed[2] || "").padEnd(places, "0") || "0"),
  );
  if (!Number.isSafeInteger(n))
    throw Error("Amount exceeds the supported range.");
  return n;
}
export const niceDate = (d: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(d + "T00:00:00Z"));
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export { states } from "../src/domain/states.ts";
