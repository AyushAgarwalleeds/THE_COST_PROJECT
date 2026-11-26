export interface Company {
  id: string;
  name: string;
  stateCode: string;
  gstin?: string;
  address?: string;
}
export type AccountGroup =
  "asset" | "liability" | "equity" | "income" | "expense";
export interface Account {
  code: string;
  name: string;
  group: AccountGroup;
}
export interface JournalLine {
  account: string;
  debit: number;
  credit: number;
}
export interface LineInput {
  sku?: string;
  description: string;
  quantityMilli: number;
  unitPrice: number;
  gstBps: number;
  discount?: number;
  inclusive?: boolean;
  hsn?: string;
}
export interface Totals {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}
export type InvoiceLine = LineInput & Totals;
export type DocumentKind = "sale" | "purchase";
interface InvoiceData {
  partyGstin?: string;
  partyAddress?: string;
  claimItc?: boolean;
  kind: DocumentKind;
  party: string;
  supplyState: string;
  supplierState?: string;
  reference?: string;
  dueDate?: string;
}
export interface Invoice extends InvoiceData, Totals {
  taxVersion: "IN-DOMESTIC-1";
  id: string;
  date: string;
  number: string;
  lines: InvoiceLine[];
}
export interface Journal {
  id: string;
  date: string;
  kind:
    | "sale"
    | "purchase"
    | "receipt"
    | "payment"
    | "journal"
    | "opening"
    | "reversal"
    | "production"
    | "credit-note"
    | "debit-note";
  memo: string;
  lines: JournalLine[];
  reverses?: string;
}
export interface Allocation {
  invoiceId: string;
  amount: number;
}
interface Base {
  id: string;
  date: string;
}
export interface StatementRow {
  reference: string;
  date: string;
  description: string;
  moneyIn: number;
  moneyOut: number;
}
export type Command =
  | (Base & { type: "statement"; rows: StatementRow[] })
  | (Base & { type: "match"; reference: string; journalId: string })
  | (Base & { type: "unmatch"; reference: string; reason: string })
  | (Base & {
      type: "item";
      sku: string;
      name: string;
      unit: string;
      category: "material" | "finished";
    })
  | (Base & {
      type: "bom";
      output: string;
      components: { sku: string; quantityMilli: number }[];
    })
  | (Base & {
      type: "produce";
      bomId: string;
      quantityMilli: number;
      reference: string;
    })
  | (Base & InvoiceData & { type: "invoice"; lines: LineInput[] })
  | (Base & {
      type: "settlement";
      kind: "receipt" | "payment";
      party: string;
      amount: number;
      allocations: Allocation[];
      channel: "bank" | "cash";
    })
  | (Base & {
      type: "journal";
      kind: "opening" | "journal";
      memo: string;
      lines: JournalLine[];
    })
  | (Base & { type: "return"; journalId: string; reason: string })
  | (Base & { type: "reverse"; journalId: string; reason: string })
  | (Base & { type: "lock"; reason: string })
  | (Base & {
      type: "account";
      code: string;
      name: string;
      group: AccountGroup;
    });
export interface Book {
  movements?: Movement[];
  version: 1;
  company: Company;
  accounts: Account[];
  invoices: Invoice[];
  journals: Journal[];
  commands: Command[];
  lockedThrough: string | null;
}
export interface Movement {
  operationId: string;
  date: string;
  sku: string;
  quantityMilli: number;
  value: number;
}
export interface BalanceRow extends Account {
  debit: number;
  credit: number;
  balance: number;
}
export interface Reports {
  trialBalance: BalanceRow[];
  totalDebit: number;
  totalCredit: number;
  revenue: number;
  expenses: number;
  profit: number;
  assets: number;
  liabilities: number;
  equity: number;
  receivables: number;
  payables: number;
  cash: number;
}
