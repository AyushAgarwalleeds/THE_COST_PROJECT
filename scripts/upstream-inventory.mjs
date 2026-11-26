import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
const root = process.argv[2];
if (!root)
  throw Error(
    "Pass a checkout of upstream a550d9ee6c4c9618833e091d08d048066bafb30c.",
  );
const pin = "a550d9ee6c4c9618833e091d08d048066bafb30c";
const source =
  "https://github.com/IamRamgarhia/Free-GST-Billing-Software/blob/" + pin + "/";
const headings = JSON.parse(
  await readFile(join(root, "src/utils/helpIndex.json"), "utf8"),
);
const partial = {
  "invoices#items":
    "Quantity, line description, HSN/SAC, manual rate and stock SKU are supported. Unit conversion and catalogue price levels are pending.",
  "invoices#client":
    "Party name and optional GSTIN/address are captured. A full contact master is pending.",
  "invoices#discounts":
    "Fixed line discounts are supported. Invoice-wide discount distribution is deferred.",
  "invoices#delivery-charges":
    "Additional charges can be entered as taxable or untaxed lines.",
  "invoices#gstin-check":
    "PAN-shaped domestic GSTIN checksum validation. Registration lookup requires an external provider.",
  "invoices#gst":
    "Ordinary domestic rates, place of supply and separated component snapshots only.",
  "invoices#autosave":
    "Device invoice drafts persist independently by company and direction. Connected offline drafts are pending.",
  "invoices#credit-note":
    "Full returns of unpaid sales create credit notes with their accounting reversal. Partial returns are pending.",
  "reports#stock":
    "Single-warehouse quantity and average-cost value by SKU. Serial and alternate-unit reporting remain pending.",
  "reports#outstanding":
    "Outstanding receivables and payables are available. An ageing-bucket report is pending.",
  "reports#period":
    "Monthly comparison chart and domain as-of/range calculation. Configurable statement dates are pending.",
  "reports#export":
    "Trial balance CSV, financial ledger JSON and browser print. Wider report export coverage is pending.",
  "dashboard#overdue":
    "Overdue status uses due dates and outstanding balances. Reminder actions are pending.",
  "dashboard#totals":
    "Ledger-derived income, balances and expenses. Custom layouts and every historical widget are pending.",
  "settings#company-details":
    "Company name, GSTIN, address and registration state at creation. Profile revision support remains pending.",
};
const replaced = {
  "invoices#tax-inclusive":
    "Integer paise and basis-point inclusive/exclusive engine.",
  "invoices#print": "Browser print stylesheet and PDF destination.",
  "invoices#cancel": "Immutable original and correcting journal with reason.",
  "invoices#read-only":
    "Posted source ledger is immutable in ordinary workflows.",
  "dashboard#payments": "Cash/bank settlements and allocations.",
  "dashboard#edit-payment":
    "Correction through a reversal and replacement entry.",
  "dashboard#invoice-list":
    "Searchable sales/purchase registers and source document detail.",
  "dashboard#status": "Document status derived from postings and allocations.",
  "reports#profit-loss": "Ledger-derived income, expense and current profit.",
  "reports#pl-statement":
    "Income and expense balances feed the financial summary.",
  "settings#multiple-businesses":
    "Company-scoped local books and connected memberships.",
  "settings#business-profiles":
    "Company selector and separate ledger per company.",
  "settings#appearance": "Light and dark themes saved as a device preference.",
  "backup#close-books":
    "Monotonic close-through date at both posting boundaries.",
  "backup#export-backup":
    "Versioned AES-GCM export of financial events and audit.",
  "backup#restore-from-backup":
    "Authenticated restore preview and duplicate-company refusal.",
  "backup#move-pc":
    "Encrypted company export and restore to a fresh device profile.",
  "backup#edit-history":
    "Append-only posted operations, audit viewer and export.",
};
const reasons = {
  invoices:
    "Needs document lifecycle, statutory fields or format-specific UI beyond current domestic sale/purchase forms.",
  "invoice-options":
    "Template and document customisation require a versioned print designer.",
  products:
    "Advanced catalogue, warehouse and stock features require their own transactional stock operations.",
  clients:
    "Contact masters, credit policies and statements require separate modelling and permissions.",
  reports:
    "Additional report definitions need reconciled source fixtures and UI coverage.",
  "gst-returns":
    "Official schemas, period-specific rules and practitioner fixtures are pending.",
  "income-tax":
    "Requires separate current tax-rule evidence and professional validation.",
  "thermal-printing": "Requires thermal paper layouts and device verification.",
  phone:
    "Browser access uses HTTPS and server membership. Upstream LAN PIN pairing belongs to its desktop service.",
  recurring: "Needs scheduler, idempotent jobs and a lifecycle for series.",
  backup:
    "Full parity requires scheduling, migration and provider-specific integration.",
  settings:
    "Requires persisted preferences or additional company/configuration models.",
  dashboard:
    "Additional widget, filtering or contextual action requires implementation.",
  purchases:
    "Partial procurement and payment functionality exists. This specific upstream contract has no parity test.",
  receipts:
    "Core settlement works. Full upstream receipt detail, document or export behaviour needs separate verification.",
  "cash-book":
    "Cash and bank ledgers exist. Detailed upstream entry or matching behaviour requires additional validation.",
};
const incompatible = new Set([
  "install",
  "install-mac",
  "install-linux",
  "terminal",
  "update",
  "control-panel",
]);
let doc =
  "# Upstream feature index\n\nPinned upstream version 1.10.86. Each entry below is a published help topic from the source tree. Deferred parity means the full upstream behaviour has no acceptance test in COST. See FEATURE_MATRIX.md for capabilities that span more than one topic. General support and glossary entries are included for traceability.\n\n| Upstream topic | Disposition | COST evidence or remaining dependency |\n| --- | --- | --- |\n";
const esc = (s) => s.replaceAll("|", "\\|").replaceAll("\n", " ");
for (const [id, title] of headings) {
  const section = id.split("#")[0];
  const status = replaced[id]
    ? "Replaced"
    : partial[id]
      ? "Partial, remainder deferred"
      : incompatible.has(section)
        ? "Incompatible"
        : "Deferred parity";
  const evidence =
    replaced[id] ||
    partial[id] ||
    (incompatible.has(section)
      ? "Desktop launcher and installation routines are replaced by PWA installation and server packaging."
      : reasons[section] ||
        "Port and verify this topic against the COST workflow and user guide before claiming parity.");
  doc +=
    "| " + esc(title) + " (" + id + ") | " + status + " | " + evidence + " |\n";
}
doc +=
  "\n## Source coverage\n\nSource review surface for capabilities beyond the published help index. Each file links to the pinned source. The summary matrix records module-family decisions.\n\n";
for (const folder of [
  "src/components",
  "src/utils",
  "src/services",
  "tests",
  "scripts",
]) {
  const files = (
    await readdir(join(root, folder), { withFileTypes: true })
  ).filter((f) => f.isFile());
  doc +=
    "### " +
    folder +
    "\n\n" +
    files
      .map(
        (f) =>
          "[" +
          f.name +
          "](" +
          source +
          folder +
          "/" +
          encodeURIComponent(f.name) +
          ")",
      )
      .join(" · ") +
    "\n\n";
}
await writeFile("docs/upstream-index.md", doc);
console.log("Indexed " + headings.length + " upstream topics.");
