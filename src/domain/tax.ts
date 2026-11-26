import type { LineInput, InvoiceLine, Totals } from "./types.ts";
import {
  add,
  ensure,
  fields,
  integer,
  small,
  state,
  word,
} from "./validation.ts";

function rounded(numerator: bigint, denominator: bigint): number {
  return small((numerator * 2n + denominator) / (denominator * 2n));
}

export function calculateInvoice(
  inputs: LineInput[],
  supplierState: string,
  supplyState: string,
): Totals & { lines: InvoiceLine[] } {
  state(supplierState);
  state(supplyState);
  ensure(
    Array.isArray(inputs) && inputs.length >= 1 && inputs.length <= 300,
    "An invoice requires 1 to 300 lines.",
  );
  const totals: Totals = { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
  const lines = inputs.map((input) => {
    fields(input, [
      "description",
      "quantityMilli",
      "unitPrice",
      "gstBps",
      "discount",
      "inclusive",
      "hsn",
      "sku",
    ]);
    word(input.description, "line description", 500);
    integer(input.quantityMilli, "quantity in thousandths", 1);
    integer(input.unitPrice, "unit price in paise");
    integer(input.gstBps, "GST rate in basis points", 0, 10000);
    if (input.hsn !== undefined)
      ensure(
        typeof input.hsn === "string" && /^\d{4}(\d{2}){0,2}$/.test(input.hsn),
        "HSN or SAC must contain 4, 6 or 8 digits.",
      );
    if (input.inclusive !== undefined)
      ensure(typeof input.inclusive === "boolean", "Invalid pricing mode.");
    const discount = input.discount === undefined ? 0 : input.discount;
    const lineAmount = rounded(
      BigInt(input.quantityMilli) * BigInt(input.unitPrice),
      1000n,
    );
    integer(discount, "line discount", 0, lineAmount);
    const amount = lineAmount - discount;
    const rate = BigInt(input.gstBps);
    const taxable = input.inclusive
      ? rounded(BigInt(amount) * 10000n, 10000n + rate)
      : amount;
    const tax = input.inclusive
      ? amount - taxable
      : rounded(BigInt(taxable) * rate, 10000n);
    const total = add(taxable, tax);
    const intra = supplierState === supplyState;
    const cgst = intra ? rounded(BigInt(tax), 2n) : 0;
    const result = {
      ...input,
      taxable,
      cgst,
      sgst: intra ? tax - cgst : 0,
      igst: intra ? 0 : tax,
      total,
    };
    for (const key of Object.keys(totals) as (keyof Totals)[])
      totals[key] = add(totals[key], result[key]);
    return result;
  });
  return { ...totals, lines };
}
