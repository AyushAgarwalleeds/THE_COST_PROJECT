// Generate only synthetic records using the pinned original calculator.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
const { computeInvoiceTotals } = await import(
  pathToFileURL(resolve(process.argv[2], "src/utils.js")).href
);
const profile = {
    businessName: "Synthetic Studio",
    country: "India",
    state: "Maharashtra",
    gstin: "",
  },
  client = {
    name: "Synthetic customer",
    country: "India",
    state: "Delhi",
    gstin: "",
  };
const details = {
    invoiceNumber: "SYN-001",
    invoiceDate: "2026-04-01",
    dueDate: "2026-04-30",
    placeOfSupply: "Delhi",
  },
  items = [
    {
      name: "Design service",
      hsn: "998313",
      quantity: 2,
      rate: 1500,
      taxPercent: 18,
      discount: 0,
      unit: "Nos",
    },
  ];
const totals = computeInvoiceTotals({
  items,
  profile,
  client,
  details,
  showGST: true,
});
const bills = [
  {
    id: details.invoiceNumber,
    invoiceNumber: details.invoiceNumber,
    invoiceDate: details.invoiceDate,
    clientName: client.name,
    invoiceType: "tax-invoice",
    currency: "INR",
    status: "unpaid",
    paidAmount: 0,
    payments: [],
    totalAmount: totals.total,
    totalTaxAmount: totals.totalTaxAmount,
    data: {
      profile,
      client,
      details,
      items,
      totals,
      invoiceType: "tax-invoice",
      invoiceOptions: {},
      taxInclusive: false,
    },
  },
];
await mkdir("tests/fixtures", { recursive: true });
await writeFile(
  "tests/fixtures/free-gst-1.10.86.json",
  JSON.stringify({ profile, bills, clients: [client] }, null, 2) + "\n",
);
