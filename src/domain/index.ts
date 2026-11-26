import type {
  AccountGroup,
  Book,
  Command,
  Company,
  Invoice,
  Journal,
  JournalLine,
} from "./types.ts";
import { validateGstin } from "./gstin.ts";
import { controlAccounts, defaultAccounts } from "./chart.ts";
import { matches, validateBank } from "./bank.ts";
import {
  item,
  itemMaster,
  move,
  production,
  stockAccount,
  validateBom,
} from "./stock.ts";
import { calculateInvoice } from "./tax.ts";
import {
  add,
  canonical,
  date,
  ensure,
  fields,
  id,
  integer,
  record,
  state,
  word,
} from "./validation.ts";
export * from "./types.ts";
export { calculateInvoice };
export function createBook(company: Company): Book {
  fields(company, ["id", "name", "stateCode", "gstin", "address"]);
  if (company.gstin !== undefined)
    validateGstin(company.gstin, company.stateCode);
  if (company.address !== undefined)
    word(company.address, "company address", 400);
  id(company.id);
  word(company.name, "company name");
  state(company.stateCode);
  return {
    version: 1,
    company: { ...company },
    commands: [],
    invoices: [],
    journals: [],
    accounts: defaultAccounts(),
    lockedThrough: null,
  };
}
export function isReversed(book: Book, journalId: string, asOf = "9999-12-31") {
  return book.journals.some((j) => j.reverses === journalId && j.date <= asOf);
}
export function outstanding(
  book: Book,
  invoiceId: string,
  asOf = "9999-12-31",
) {
  const invoice = book.invoices.find((i) => i.id === invoiceId);
  ensure(invoice, "Invoice does not exist.");
  if (invoice.date > asOf || isReversed(book, invoiceId, asOf)) return 0;
  let balance = invoice.total;
  for (const c of book.commands) {
    if (
      c.type === "settlement" &&
      c.date <= asOf &&
      !isReversed(book, c.id, asOf)
    )
      for (const a of c.allocations)
        if (a.invoiceId === invoiceId) balance = add(balance, -a.amount);
  }
  return balance;
}
function checkedLines(book: Book, lines: JournalLine[]) {
  ensure(
    Array.isArray(lines) && lines.length >= 2 && lines.length <= 500,
    "Enter at least two journal lines and at most 500.",
  );
  let debits = 0,
    credits = 0;
  for (const line of lines) {
    fields(line, ["account", "debit", "credit"]);
    ensure(
      book.accounts.some((a) => a.code === line.account),
      "Unknown account code.",
    );
    integer(line.debit, "debit");
    integer(line.credit, "credit");
    ensure(
      line.debit > 0 !== line.credit > 0,
      "Each line needs exactly one positive debit or credit.",
    );
    debits = add(debits, line.debit);
    credits = add(credits, line.credit);
  }
  ensure(debits === credits, "The journal's debits and credits must balance.");
  return lines;
}
function leg(account: string, signedDebit: number): JournalLine {
  return {
    account,
    debit: Math.max(0, signedDebit),
    credit: Math.max(0, -signedDebit),
  };
}
const groups: AccountGroup[] = [
  "asset",
  "liability",
  "equity",
  "income",
  "expense",
];
export function applyCommand(book: Book, input: Command): Book {
  const c = structuredClone(input);
  record(c);
  id(c.id);
  date(c.date);
  const previous = book.commands.find((x) => x.id === c.id);
  if (previous) {
    ensure(
      canonical(previous) === canonical(c),
      "Operation ID was already used with different details.",
    );
    return book;
  }
  ensure(
    !book.lockedThrough || c.date > book.lockedThrough,
    "The accounting period is locked.",
  );
  let result = { ...book, commands: [...book.commands, c] };
  const post = (
    kind: Journal["kind"],
    memo: string,
    lines: JournalLine[],
    reverses?: string,
  ) => {
    result.journals = [
      ...book.journals,
      {
        id: c.id,
        date: c.date,
        kind,
        memo,
        lines: checkedLines(book, lines),
        ...(reverses ? { reverses } : {}),
      },
    ];
  };
  switch (c.type) {
    case "statement":
    case "match":
    case "unmatch":
      validateBank(book, c);
      break;
    case "item":
      itemMaster(book, c);
      break;
    case "bom":
      validateBom(book, c);
      break;
    case "produce": {
      result.movements = [...(book.movements || [])];
      const value = production(book, c, result.movements);
      post("production", c.reference, [
        leg("1410", value),
        leg("1400", -value),
      ]);
      break;
    }
    case "account":
      fields(c, ["id", "date", "type", "code", "name", "group"]);
      ensure(
        typeof c.code === "string" &&
          /^[1-9][0-9]{3,7}$/.test(c.code) &&
          !book.accounts.some((a) => a.code === c.code),
        "Choose an unused 4–8 digit account code.",
      );
      word(c.name, "account name");
      ensure(groups.includes(c.group), "Unknown account group.");
      result.accounts = [
        ...book.accounts,
        { code: c.code, name: c.name, group: c.group },
      ];
      break;
    case "lock":
      fields(c, ["id", "date", "type", "reason"]);
      word(c.reason, "reason");
      result.lockedThrough = c.date;
      break;
    case "journal":
      fields(c, ["id", "date", "type", "kind", "memo", "lines"]);
      ensure(
        c.kind === "opening" || c.kind === "journal",
        "Unknown journal kind.",
      );
      word(c.memo, "journal description");
      checkedLines(book, c.lines);
      ensure(
        c.lines.every((l) => !controlAccounts.has(l.account)),
        "Post receivables, payables and GST through a document or settlement.",
      );
      ensure(
        new Set(c.lines.map((l) => l.account)).size >= 2,
        "Choose distinct debit and credit accounts.",
      );
      if (c.kind === "opening")
        ensure(
          c.lines.every(
            (l) =>
              !["income", "expense"].includes(
                book.accounts.find((a) => a.code === l.account)!.group,
              ),
          ),
          "Opening balances require balance sheet accounts.",
        );
      post(c.kind, c.memo, c.lines);
      break;
    case "invoice": {
      fields(c, [
        "id",
        "date",
        "type",
        "kind",
        "party",
        "supplyState",
        "supplierState",
        "reference",
        "dueDate",
        "lines",
        "claimItc",
        "partyGstin",
        "partyAddress",
      ]);
      const sale = c.kind === "sale";
      ensure(sale || c.kind === "purchase", "Unknown invoice direction.");
      word(c.party, "counterparty");
      state(c.supplyState);
      if (sale)
        ensure(
          c.supplierState === undefined ||
            c.supplierState === book.company.stateCode,
          "Sales must use the company registration state.",
        );
      if (c.claimItc !== undefined)
        ensure(
          !sale && typeof c.claimItc === "boolean",
          "Invalid input credit election.",
        );
      const supplier = sale ? book.company.stateCode : c.supplierState;
      state(supplier);
      if (c.partyGstin !== undefined)
        validateGstin(c.partyGstin, sale ? undefined : supplier);
      if (c.partyAddress !== undefined)
        word(c.partyAddress, "party address", 400);
      if (c.dueDate !== undefined) {
        date(c.dueDate);
        ensure(c.dueDate >= c.date, "Due date precedes invoice date.");
      }
      if (!sale || c.reference !== undefined) {
        word(c.reference, "invoice reference", 80);
        ensure(
          !book.invoices.some(
            (i) =>
              i.kind === c.kind &&
              i.party.toLowerCase() === c.party.toLowerCase() &&
              i.reference?.toLowerCase() === c.reference!.toLowerCase() &&
              !isReversed(book, i.id),
          ),
          "Duplicate reference for this party.",
        );
      }
      const totals = calculateInvoice(c.lines, supplier, c.supplyState);
      ensure(totals.total > 0, "Document total must be positive.");
      const sequence =
        book.invoices.filter((i) => i.kind === c.kind).length + 1;
      const number =
        (sale ? "INV-" : "PUR-") + String(sequence).padStart(5, "0");
      const { type: _type, ...data } = c;
      const invoice: Invoice = {
        ...data,
        supplierState: supplier,
        taxVersion: "IN-DOMESTIC-1",
        number,
        ...totals,
      };
      result.invoices = [...book.invoices, invoice];
      const sign = sale ? -1 : 1;
      const separateTax = sale || c.claimItc === true;
      const lines = [leg(sale ? "1100" : "2000", -sign * totals.total)];
      const postings = new Map<string, number>();
      const accumulate = (code: string, value: number) =>
        postings.set(code, add(postings.get(code) ?? 0, value));
      const movements = [...(book.movements || [])];
      for (const line of totals.lines) {
        const basis = separateTax ? line.taxable : line.total;
        if (line.sku !== undefined) {
          const asset = stockAccount(item(book, line.sku, c.date));
          const cost = move(
            movements,
            c,
            line.sku,
            sale ? -line.quantityMilli : line.quantityMilli,
            sale ? undefined : basis,
          );
          if (sale) {
            accumulate("4000", -basis);
            accumulate("5010", -cost);
            accumulate(asset, cost);
          } else accumulate(asset, basis);
        } else accumulate(sale ? "4000" : "5000", sign * basis);
      }
      if (movements.length !== (book.movements || []).length)
        result.movements = movements;
      for (const [code, value] of postings)
        if (value) lines.push(leg(code, value));
      if (separateTax)
        for (const [account, value] of [
          [sale ? "2101" : "1201", totals.cgst],
          [sale ? "2102" : "1202", totals.sgst],
          [sale ? "2103" : "1203", totals.igst],
        ] as const)
          if (value) lines.push(leg(account, sign * value));
      post(
        c.kind,
        number + " · " + c.party,
        lines.filter((l) => l.debit || l.credit),
      );
      break;
    }
    case "settlement": {
      fields(c, [
        "id",
        "date",
        "type",
        "kind",
        "party",
        "amount",
        "channel",
        "allocations",
      ]);
      word(c.party, "counterparty");
      integer(c.amount, "payment amount", 1);
      const receipt = c.kind === "receipt";
      ensure(receipt || c.kind === "payment", "Unknown settlement direction.");
      ensure(
        c.channel === "bank" || c.channel === "cash",
        "Choose bank or cash.",
      );
      ensure(
        Array.isArray(c.allocations) && c.allocations.length <= 300,
        "Invalid allocations.",
      );
      let allocated = 0;
      const seen = new Set<string>();
      for (const a of c.allocations) {
        fields(a, ["invoiceId", "amount"]);
        id(a.invoiceId);
        integer(a.amount, "allocation", 1);
        ensure(!seen.has(a.invoiceId), "An invoice was allocated twice.");
        seen.add(a.invoiceId);
        const inv = book.invoices.find((i) => i.id === a.invoiceId);
        ensure(
          inv &&
            inv.kind === (receipt ? "sale" : "purchase") &&
            inv.party === c.party &&
            inv.date <= c.date &&
            !isReversed(book, inv.id),
          "Allocation does not match an open document for this party.",
        );
        // Backdating must not temporarily overallocate between subsequent payments and reversals.
        const checkpoints = new Set([
          c.date,
          ...book.journals.filter((j) => j.date > c.date).map((j) => j.date),
        ]);
        for (const day of checkpoints)
          ensure(
            a.amount <= outstanding(book, inv.id, day),
            "Allocation exceeds the available invoice balance.",
          );
        allocated = add(allocated, a.amount);
      }
      ensure(allocated <= c.amount, "Allocations exceed the payment.");
      const sign = receipt ? 1 : -1;
      const lines = [
        leg(c.channel === "bank" ? "1010" : "1000", sign * c.amount),
      ];
      if (allocated)
        lines.push(leg(receipt ? "1100" : "2000", -sign * allocated));
      if (allocated < c.amount)
        lines.push(
          leg(receipt ? "2010" : "1110", -sign * (c.amount - allocated)),
        );
      post(c.kind, c.party, lines);
      break;
    }
    case "return":
    case "reverse": {
      fields(c, ["id", "date", "type", "journalId", "reason"]);
      id(c.journalId);
      word(c.reason, "reason");
      const j = book.journals.find((j) => j.id === c.journalId);
      ensure(
        j && !j.reverses && j.date <= c.date && !isReversed(book, j.id),
        "Choose a posted, unreversed entry dated on or before the reversal.",
      );
      if (c.type === "return")
        ensure(
          j.kind === "sale" || j.kind === "purchase",
          "Select an invoice for a full return.",
        );
      ensure(
        ![...matches(book).values()].includes(j.id),
        "Remove the bank reconciliation match before reversing this entry.",
      );
      for (const p of book.commands)
        if (
          p.type === "settlement" &&
          p.allocations.some((a) => a.invoiceId === j.id)
        )
          ensure(
            isReversed(book, p.id, c.date),
            c.type === "return"
              ? "Full returns currently require an unpaid document."
              : "Reverse allocated payments first.",
          );
      const history = book.movements || [],
        original = history.filter((m) => m.operationId === j.id);
      if (original.length) {
        for (const m of original)
          ensure(
            history
              .filter(
                (x) =>
                  x.sku === m.sku &&
                  !isReversed(book, x.operationId) &&
                  !book.journals.some(
                    (r) => r.id === x.operationId && r.reverses !== undefined,
                  ),
              )
              .at(-1)?.operationId === j.id,
            "Reverse later stock activity first.",
          );
        result.movements = [...history];
        for (const m of original.toReversed())
          move(result.movements, c, m.sku, -m.quantityMilli, -m.value);
      }
      const noteKind = j.kind === "sale" ? "credit-note" : "debit-note";
      const reference =
        (j.kind === "sale" ? "CN-" : "DN-") +
        String(
          book.journals.filter((x) => x.kind === noteKind).length + 1,
        ).padStart(5, "0");
      post(
        c.type === "return" ? noteKind : "reversal",
        c.type === "return" ? reference + " · " + c.reason : c.reason,
        j.lines.map((l) => ({
          account: l.account,
          debit: l.credit,
          credit: l.debit,
        })),
        j.id,
      );
      break;
    }
    default:
      throw new Error("Unsupported posting operation.");
  }
  reports(result); // reject cumulative overflow before committing any changes
  return result;
}
export function reports(book: Book, asOf = "9999-12-31", from = "") {
  const totals = new Map(
    book.accounts.map((a) => [a.code, { debit: 0, credit: 0 }]),
  );
  let revenue = 0,
    expenses = 0;
  for (const j of book.journals) {
    if (j.date > asOf) continue;
    for (const line of j.lines) {
      const t = totals.get(line.account)!;
      t.debit = add(t.debit, line.debit);
      t.credit = add(t.credit, line.credit);
      if (j.date >= from) {
        const group = book.accounts.find((a) => a.code === line.account)!.group;
        if (group === "income")
          revenue = add(revenue, line.credit - line.debit);
        if (group === "expense")
          expenses = add(expenses, line.debit - line.credit);
      }
    }
  }
  let assets = 0,
    liabilities = 0,
    capital = 0,
    lifetimeProfit = 0,
    totalDebit = 0,
    totalCredit = 0;
  const trialBalance = book.accounts.map((a) => {
    const t = totals.get(a.code)!,
      signed = t.debit - t.credit;
    if (a.group === "asset") assets = add(assets, signed);
    if (a.group === "liability") liabilities = add(liabilities, -signed);
    if (a.group === "equity") capital = add(capital, -signed);
    if (a.group === "income" || a.group === "expense")
      lifetimeProfit = add(lifetimeProfit, -signed);
    totalDebit = add(totalDebit, Math.max(0, signed));
    totalCredit = add(totalCredit, Math.max(0, -signed));
    return {
      ...a,
      debit: Math.max(0, signed),
      credit: Math.max(0, -signed),
      balance: signed,
    };
  });
  const net = (code: string) => {
    const t = totals.get(code)!;
    return t.debit - t.credit;
  };
  return {
    trialBalance,
    totalDebit,
    totalCredit,
    revenue,
    expenses,
    profit: add(revenue, -expenses),
    assets,
    liabilities,
    equity: add(capital, lifetimeProfit),
    receivables: net("1100"),
    payables: -net("2000"),
    cash: add(net("1000"), net("1010")),
  };
}
export function restoreBook(raw: unknown) {
  fields(raw, ["version", "company", "commands"]);
  record(raw);
  ensure(
    raw.version === 1 &&
      Array.isArray(raw.commands) &&
      raw.commands.length <= 50000,
    "Unsupported backup version or size.",
  );
  let book = createBook(raw.company as Company);
  for (const c of raw.commands) {
    const next = applyCommand(book, c);
    ensure(next !== book, "Backup contains duplicate events.");
    book = next;
  }
  return book;
}
