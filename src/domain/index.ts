import type { AccountGroup, Book, Command, Company, Invoice, Journal, JournalLine } from "./types.ts"
import { controlAccounts, defaultAccounts } from "./chart.ts"
import { calculateInvoice } from "./tax.ts"
import { add, canonical, date, ensure, fields, id, integer, record, state, word } from "./validation.ts"
export * from "./types.ts"
export { calculateInvoice }
export function createBook(company: Company): Book {
  fields(company, ["id", "name", "stateCode"])
  id(company.id); word(company.name, "company name"); state(company.stateCode)
  return { version: 1, company: { ...company }, commands: [], invoices: [], journals: [], accounts: defaultAccounts(), lockedThrough: null }
}
export function isReversed(book: Book, journalId: string, asOf = "9999-12-31") {
  return book.journals.some(j => j.reverses === journalId && j.date <= asOf)
}
export function outstanding(book: Book, invoiceId: string, asOf = "9999-12-31") {
  const invoice = book.invoices.find(i => i.id === invoiceId)
  ensure(invoice, "Invoice does not exist.")
  if (invoice.date > asOf || isReversed(book, invoiceId, asOf)) return 0
  let balance = invoice.total
  for (const c of book.commands) {
    if (c.type === "settlement" && c.date <= asOf && !isReversed(book, c.id, asOf))
      for (const a of c.allocations) if (a.invoiceId === invoiceId) balance = add(balance, -a.amount)
  }
  return balance
}
function checkedLines(book: Book, lines: JournalLine[]) {
  ensure(Array.isArray(lines) && lines.length >= 2 && lines.length <= 500, "Enter at least two journal lines and at most 500.")
  let debits = 0, credits = 0
  for (const line of lines) {
    fields(line, ["account", "debit", "credit"])
    ensure(book.accounts.some(a => a.code === line.account), "Unknown account code.")
    integer(line.debit, "debit"); integer(line.credit, "credit")
    ensure((line.debit > 0) !== (line.credit > 0), "Each line needs exactly one positive debit or credit.")
    debits = add(debits, line.debit); credits = add(credits, line.credit)
  }
  ensure(debits === credits, "The journal's debits and credits must balance.")
  return lines
}
function leg(account: string, signedDebit: number): JournalLine {
  return { account, debit: Math.max(0, signedDebit), credit: Math.max(0, -signedDebit) }
}
const groups: AccountGroup[] = ["asset", "liability", "equity", "income", "expense"]
export function applyCommand(book: Book, input: Command): Book {
  const c = structuredClone(input)
  record(c); id(c.id); date(c.date)
  const previous = book.commands.find(x => x.id === c.id)
  if (previous) {
    ensure(canonical(previous) === canonical(c), "Operation ID was already used with different details.")
    return book
  }
  ensure(!book.lockedThrough || c.date > book.lockedThrough, "The accounting period is locked.")
  let result = { ...book, commands: [...book.commands, c] }
  const post = (kind: Journal["kind"], memo: string, lines: JournalLine[], reverses?: string) => {
    result.journals = [...book.journals, { id: c.id, date: c.date, kind, memo, lines: checkedLines(book, lines), ...(reverses ? { reverses } : {}) }]
  }
  switch (c.type) {
    case "account":
      fields(c, ["id","date","type","code","name","group"])
      ensure(typeof c.code === "string" && /^[1-9][0-9]{3,7}$/.test(c.code) && !book.accounts.some(a => a.code === c.code), "Choose an unused 4–8 digit account code.")
      word(c.name, "account name"); ensure(groups.includes(c.group), "Unknown account group.")
      result.accounts = [...book.accounts, { code: c.code, name: c.name, group: c.group }]
      break
    case "lock":
      fields(c, ["id","date","type","reason"]); word(c.reason, "reason")
      result.lockedThrough = c.date
      break
    case "journal":
      fields(c, ["id","date","type","kind","memo","lines"])
      ensure(c.kind === "opening" || c.kind === "journal", "Unknown journal kind.")
      word(c.memo, "journal description")
      checkedLines(book,c.lines)
      ensure(c.lines.every(l => !controlAccounts.has(l.account)), "Post receivables, payables and GST through a document or settlement.")
      if (c.kind === "opening") ensure(c.lines.every(l => !["income","expense"].includes(book.accounts.find(a=>a.code===l.account)!.group)), "Opening balances require balance sheet accounts.")
      post(c.kind, c.memo, c.lines)
      break
    case "invoice": {
      fields(c, ["id","date","type","kind","party","supplyState","supplierState","reference","dueDate","lines","claimItc"])
      const sale = c.kind === "sale"
      ensure(sale || c.kind === "purchase", "Unknown invoice direction.")
      word(c.party, "counterparty"); state(c.supplyState)
      if (sale) ensure(c.supplierState === undefined || c.supplierState === book.company.stateCode, "Sales must use the company registration state.")
      if (c.claimItc !== undefined) ensure(!sale && typeof c.claimItc === "boolean", "Invalid input credit election.")
      const supplier = sale ? book.company.stateCode : c.supplierState
      state(supplier)
      if (c.dueDate !== undefined) { date(c.dueDate); ensure(c.dueDate >= c.date, "Due date precedes invoice date.") }
      if (!sale || c.reference !== undefined) {
        word(c.reference, "invoice reference", 80)
        ensure(!book.invoices.some(i => i.kind === c.kind && i.party.toLowerCase() === c.party.toLowerCase() && i.reference?.toLowerCase() === c.reference!.toLowerCase() && !isReversed(book,i.id)), "Duplicate reference for this party.")
      }
      const totals = calculateInvoice(c.lines, supplier, c.supplyState)
      ensure(totals.total > 0, "Document total must be positive.")
      const sequence = book.invoices.filter(i => i.kind === c.kind).length + 1
      const number = (sale ? "INV-" : "PUR-") + String(sequence).padStart(5, "0")
      const { type: _type, ...data } = c
      const invoice: Invoice = { ...data, supplierState: supplier, number, ...totals }
      result.invoices = [...book.invoices, invoice]
      const sign = sale ? -1 : 1
      const separateTax = sale || c.claimItc === true
      const lines = [leg(sale ? "1100" : "2000", -sign * totals.total), leg(sale ? "4000" : "5000", sign * (separateTax ? totals.taxable : totals.total))]
      if (separateTax) for (const [account, value] of [[sale?"2101":"1201",totals.cgst],[sale?"2102":"1202",totals.sgst],[sale?"2103":"1203",totals.igst]] as const) if (value) lines.push(leg(account, sign * value))
      post(c.kind, number + " · " + c.party, lines.filter(l => l.debit || l.credit))
      break
    }
    case "settlement": {
      fields(c, ["id","date","type","kind","party","amount","channel","allocations"])
      word(c.party,"counterparty"); integer(c.amount,"payment amount",1)
      const receipt = c.kind === "receipt"
      ensure(receipt || c.kind === "payment", "Unknown settlement direction.")
      ensure(c.channel === "bank" || c.channel === "cash", "Choose bank or cash.")
      ensure(Array.isArray(c.allocations) && c.allocations.length <= 300, "Invalid allocations.")
      let allocated = 0
      const seen = new Set<string>()
      for (const a of c.allocations) {
        fields(a, ["invoiceId","amount"]); id(a.invoiceId); integer(a.amount, "allocation",1)
        ensure(!seen.has(a.invoiceId), "An invoice was allocated twice."); seen.add(a.invoiceId)
        const inv = book.invoices.find(i => i.id === a.invoiceId)
        ensure(inv && inv.kind === (receipt?"sale":"purchase") && inv.party === c.party && inv.date <= c.date && !isReversed(book,inv.id), "Allocation does not match an open document for this party.")
        // Backdating must not temporarily overallocate between subsequent payments and reversals.
        const checkpoints = new Set([c.date, ...book.journals.filter(j=>j.date>c.date).map(j=>j.date)])
        for (const day of checkpoints) ensure(a.amount <= outstanding(book, inv.id, day), "Allocation exceeds the available invoice balance.")
        allocated = add(allocated,a.amount)
      }
      ensure(allocated <= c.amount, "Allocations exceed the payment.")
      const sign = receipt ? 1 : -1
      const lines = [leg(c.channel === "bank" ? "1010" : "1000", sign * c.amount)]
      if (allocated) lines.push(leg(receipt?"1100":"2000", -sign * allocated))
      if (allocated < c.amount) lines.push(leg(receipt?"2010":"1110", -sign * (c.amount - allocated)))
      post(c.kind,c.party,lines)
      break
    }
    case "reverse": {
      fields(c, ["id","date","type","journalId","reason"]); id(c.journalId); word(c.reason,"reason")
      const j = book.journals.find(j=>j.id === c.journalId)
      ensure(j && j.kind !== "reversal" && j.date <= c.date && !isReversed(book,j.id), "Choose a posted, unreversed entry dated on or before the reversal.")
      for (const p of book.commands) if (p.type === "settlement" && p.allocations.some(a=>a.invoiceId===j.id))
        ensure(isReversed(book,p.id,c.date), "Reverse allocated payments first.")
      post("reversal", c.reason, j.lines.map(l=>({account:l.account,debit:l.credit,credit:l.debit})), j.id)
      break
    }
    default: throw new Error("Unsupported posting operation.")
  }
  reports(result) // reject cumulative overflow before committing any changes
  return result
}
export function reports(book: Book, asOf = "9999-12-31", from = "") {
  const totals = new Map(book.accounts.map(a=>[a.code,{debit:0,credit:0}]))
  let revenue=0, expenses=0
  for (const j of book.journals) {
    if (j.date > asOf) continue
    for (const line of j.lines) {
      const t=totals.get(line.account)!
      t.debit=add(t.debit,line.debit); t.credit=add(t.credit,line.credit)
      if(j.date>=from) {
        const group=book.accounts.find(a=>a.code===line.account)!.group
        if(group==="income") revenue=add(revenue,line.credit-line.debit)
        if(group==="expense") expenses=add(expenses,line.debit-line.credit)
      }
    }
  }
  let assets=0,liabilities=0,capital=0,lifetimeProfit=0,totalDebit=0,totalCredit=0
  const trialBalance=book.accounts.map(a=>{
    const t=totals.get(a.code)!, signed=t.debit-t.credit
    if(a.group==="asset") assets=add(assets,signed)
    if(a.group==="liability") liabilities=add(liabilities,-signed)
    if(a.group==="equity") capital=add(capital,-signed)
    if(a.group==="income" || a.group==="expense") lifetimeProfit=add(lifetimeProfit,-signed)
    totalDebit=add(totalDebit,Math.max(0,signed)); totalCredit=add(totalCredit,Math.max(0,-signed))
    return {...a,debit:Math.max(0,signed),credit:Math.max(0,-signed),balance:signed}
  })
  const net=(code:string)=>{const t=totals.get(code)!; return t.debit-t.credit}
  return {trialBalance,totalDebit,totalCredit,revenue,expenses,profit:add(revenue,-expenses),assets,liabilities,equity:add(capital,lifetimeProfit),receivables:net("1100"),payables:-net("2000"),cash:add(net("1000"),net("1010"))}
}
export function restoreBook(raw: unknown) {
  fields(raw,["version","company","commands"]); record(raw)
  ensure(raw.version === 1 && Array.isArray(raw.commands) && raw.commands.length <= 50000,"Unsupported backup version or size.")
  let book=createBook(raw.company as Company)
  for (const c of raw.commands) {
    const next=applyCommand(book,c)
    ensure(next!==book,"Backup contains duplicate events."); book=next
  }
  return book
}
