import {
  applyCommand,
  calculateInvoice,
  type Book,
  type Command,
} from "./index.ts";
import { minorUnits } from "./csv.ts";
import { add, ensure, record, word } from "./validation.ts";
import { states } from "./states.ts";
function jurisdiction(value: unknown) {
  const row = states.find(([code, name]) => code === value || name === value);
  ensure(row, "Unknown source registration state or place of supply.");
  return row[0];
}
function amount(value: unknown, precision = 2) {
  ensure(
    typeof value === "number" || typeof value === "string",
    "Source amount is missing.",
  );
  return minorUnits(String(value), precision);
}
async function invoiceCommand(book: Book, entry: unknown) {
  record(entry);
  const data = entry.data;
  record(data);
  const profile = data.profile,
    client = data.client,
    details = data.details,
    totals = data.totals,
    options = data.invoiceOptions || {};
  record(profile);
  record(client);
  record(details);
  record(totals);
  record(options);
  ensure(
    entry.invoiceType === "tax-invoice" &&
      data.invoiceType === "tax-invoice" &&
      entry.currency === "INR",
    "Only INR tax invoices are supported.",
  );
  ensure(
    entry.status === "unpaid" || entry.status === "overdue",
    "Only unpaid service invoices can be migrated here.",
  );
  ensure(
    (entry.paidAmount === 0 || entry.paidAmount === "0") &&
      Array.isArray(entry.payments) &&
      !entry.payments.length &&
      !entry.cancelledAt &&
      !entry.deletedAt,
    "Payments, cancellations and deleted bills require a separate migration.",
  );
  ensure(
    profile.country === "India" &&
      client.country === "India" &&
      !client.isSEZ &&
      !options.isLUT &&
      !options.reverseCharge &&
      !entry.deleted,
    "Only ordinary domestic service invoices are supported.",
  );
  ensure(
    profile.businessName === book.company.name &&
      jurisdiction(profile.state) === book.company.stateCode &&
      (profile.gstin || "") === (book.company.gstin || ""),
    "Source business name, registration state and GSTIN must match this company.",
  );
  word(entry.invoiceNumber, "source invoice number", 80);
  word(client.name, "customer name");
  ensure(
    details.invoiceNumber === entry.invoiceNumber &&
      details.invoiceDate === entry.invoiceDate &&
      entry.clientName === client.name,
    "Source header and document snapshot disagree.",
  );
  for (const k of [
    "cess",
    "tdsAmount",
    "tcsAmount",
    "roundOff",
    "totalDiscount",
  ]) {
    ensure(
      Number(totals[k] || 0) === 0,
      "Source discounts, cess, withholding and round-off require review.",
    );
  }
  ensure(
    Array.isArray(data.items) && data.items.length > 0,
    "Missing invoice items.",
  );
  const lines = data.items.map((l: unknown) => {
    record(l);
    word(l.name, "service description", 500);
    ensure(
      typeof l.hsn === "string" && /^99\d{2}(?:\d{2})?$/.test(l.hsn),
      "Only SAC-coded service lines can be migrated.",
    );
    ensure(
      Number(l.discount || 0) === 0 && Number(l.cessPercent || 0) === 0,
      "Unsupported discounted or cess-bearing source line.",
    );
    return {
      description: l.name,
      quantityMilli: amount(l.quantity, 3),
      unitPrice: amount(l.rate),
      gstBps: amount(l.taxPercent),
      hsn: l.hsn,
      inclusive: data.taxInclusive === true,
    };
  });
  const supplyState = jurisdiction(details.placeOfSupply),
    sums = calculateInvoice(lines, book.company.stateCode, supplyState);
  ensure(
    sums.taxable === amount(totals.taxableAmount) &&
      sums.cgst === amount(totals.cgst) &&
      sums.sgst === add(amount(totals.sgst), amount(totals.utgst || 0)) &&
      sums.igst === amount(totals.igst) &&
      sums.total === amount(entry.totalAmount) &&
      sums.total === amount(totals.total) &&
      sums.total - sums.taxable === amount(entry.totalTaxAmount),
    "Source tax or gross totals do not reconcile to the paisa.",
  );
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(entry.invoiceNumber),
  );
  const id =
    "legacy-" +
    Array.from(new Uint8Array(digest))
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  const c: Command = {
    type: "invoice",
    kind: "sale",
    id,
    date: entry.invoiceDate as string,
    party: client.name,
    reference: entry.invoiceNumber,
    supplyState,
    lines,
    ...(details.dueDate ? { dueDate: details.dueDate as string } : {}),
    ...(client.gstin ? { partyGstin: client.gstin as string } : {}),
    ...(client.address ? { partyAddress: client.address as string } : {}),
  };
  return { c, sums };
}
export async function legacyPreview(book: Book, text: string) {
  ensure(text.length <= 1024 * 1024, "Choose a source file of at most 1 MiB.");
  const source = JSON.parse(text);
  record(source);
  ensure(
    Array.isArray(source.bills) &&
      source.bills.length > 0 &&
      source.bills.length <= 100,
    "Provide a v1.10.86 JSON export containing 1–100 unpaid service bills.",
  );
  const omitted = Object.entries(source)
    .filter(([k, v]) => k !== "bills" && Array.isArray(v) && v.length)
    .map(([k, v]) => k + " (" + (v as unknown[]).length + ")");
  let result = book,
    net = 0,
    tax = 0,
    total = 0,
    existing = 0;
  const commands: Command[] = [],
    seen = new Set<string>();
  for (const [n, b] of source.bills.entries()) {
    try {
      const { c, sums } = await invoiceCommand(book, b);
      ensure(!seen.has(c.id), "Duplicate invoice number in source.");
      seen.add(c.id);
      const next = applyCommand(result, c);
      if (next === result) existing++;
      result = next;
      commands.push(c);
      net = add(net, sums.taxable);
      tax = add(tax, sums.total - sums.taxable);
      total = add(total, sums.total);
    } catch (e) {
      throw Error("Source bill " + (n + 1) + ": " + (e as Error).message);
    }
  }
  return { commands, net, tax, total, existing, omitted };
}
