export interface Company { id: string; name: string; stateCode: string }
export type AccountGroup = "asset" | "liability" | "equity" | "income" | "expense"
export interface Account { code: string; name: string; group: AccountGroup }
export interface JournalLine { account: string; debit: number; credit: number }
export interface LineInput {
  description: string
  quantityMilli: number
  unitPrice: number
  gstBps: number
  discount?: number
  inclusive?: boolean
  hsn?: string
}
export interface Totals { taxable: number; cgst: number; sgst: number; igst: number; total: number }
export type InvoiceLine = LineInput & Totals
export type DocumentKind = "sale" | "purchase"
interface InvoiceData {
  claimItc?: boolean
  kind: DocumentKind
  party: string
  supplyState: string
  supplierState?: string
  reference?: string
  dueDate?: string
}
export interface Invoice extends InvoiceData, Totals {
  id: string
  date: string
  number: string
  lines: InvoiceLine[]
}
export interface Journal {
  id: string
  date: string
  kind: "sale" | "purchase" | "receipt" | "payment" | "journal" | "opening" | "reversal"
  memo: string
  lines: JournalLine[]
  reverses?: string
}
export interface Allocation { invoiceId: string; amount: number }
interface Base { id: string; date: string }
export type Command =
  | Base & InvoiceData & { type: "invoice"; lines: LineInput[] }
  | Base & { type: "settlement"; kind: "receipt" | "payment"; party: string; amount: number; allocations: Allocation[]; channel: "bank" | "cash" }
  | Base & { type: "journal"; kind: "opening" | "journal"; memo: string; lines: JournalLine[] }
  | Base & { type: "reverse"; journalId: string; reason: string }
  | Base & { type: "lock"; reason: string }
  | Base & { type: "account"; code: string; name: string; group: AccountGroup }
export interface Book {
  version: 1
  company: Company
  accounts: Account[]
  invoices: Invoice[]
  journals: Journal[]
  commands: Command[]
  lockedThrough: string | null
}
export interface BalanceRow extends Account { debit: number; credit: number; balance: number }
export interface Reports {
  trialBalance: BalanceRow[]
  totalDebit: number
  totalCredit: number
  revenue: number
  expenses: number
  profit: number
  assets: number
  liabilities: number
  equity: number
  receivables: number
  payables: number
  cash: number
}
