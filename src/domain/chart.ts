import type { Account, AccountGroup } from "./types.ts";

const chart: [string, string, AccountGroup][] = [
  ["1000", "Cash in hand", "asset"],
  ["1010", "Bank", "asset"],
  ["1100", "Trade receivables", "asset"],
  ["1110", "Advances to suppliers", "asset"],
  ["1120", "Prepaid expenses", "asset"],
  ["1201", "Input CGST", "asset"],
  ["1202", "Input SGST / UTGST", "asset"],
  ["1203", "Input IGST", "asset"],
  ["1300", "Equipment", "asset"],
  ["1310", "Accumulated depreciation", "asset"],
  ["1400", "Materials inventory", "asset"],
  ["1410", "Finished inventory", "asset"],
  ["5010", "Cost of goods sold", "expense"],
  ["2000", "Trade payables", "liability"],
  ["2010", "Advances from customers", "liability"],
  ["2020", "Accrued expenses", "liability"],
  ["2101", "Output CGST", "liability"],
  ["2102", "Output SGST / UTGST", "liability"],
  ["2103", "Output IGST", "liability"],
  ["2200", "Loans payable", "liability"],
  ["3000", "Owner's equity", "equity"],
  ["3100", "Retained earnings", "equity"],
  ["4000", "Sales revenue", "income"],
  ["5000", "Purchases", "expense"],
  ["5100", "Operating expenses", "expense"],
  ["5110", "Interest expense", "expense"],
  ["5120", "Depreciation expense", "expense"],
];
export function defaultAccounts(): Account[] {
  return chart.map(([code, name, group]) => ({ code, name, group }));
}
export const controlAccounts = new Set([
  "1100",
  "1110",
  "2000",
  "2010",
  "1201",
  "1202",
  "1203",
  "2101",
  "2102",
  "2103",
  "1400",
  "1410",
  "5010",
]);
