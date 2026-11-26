# Accounting rules

COST supports INR and a single registration state per company. Values are signed or unsigned safe integers in paise as appropriate. GST rates use basis points and quantities use thousandths. Decimal inputs are parsed as text. Multiplication and division use BigInt intermediates. An amount outside the representable report range rejects the command.

## Documents and tax

Quantities multiplied by unit prices round half up to a paisa per line. A fixed line discount reduces that amount. For exclusive prices the rate is applied to the discounted taxable amount. For inclusive prices the taxable amount is extracted and tax is the residual. An ordinary domestic intrastate supply splits total tax into CGST and SGST or UTGST, assigning a residual paisa to CGST. Interstate supplies use IGST. The posted lines record rates, bases and components. A qualified practitioner must validate the selected rounding convention and classification for the operating business.

| Operation | Debit | Credit |
| --- | --- | --- |
| Sale | Trade receivables | Sales and applicable output GST |
| Purchase | Expense or inventory and eligible input GST | Trade payables |
| Ineligible purchase credit | Gross expense or inventory | Trade payables |
| Receipt | Cash or bank | Allocated receivables and any customer advance |
| Payment | Allocated payables and any supplier advance | Cash or bank |
| Stock sale | Cost of goods sold | Inventory at moving weighted-average cost |
| Production | Finished inventory at consumed material cost | Materials inventory |
| Reversal | Original credits | Original debits |

Unallocated amounts remain advances. Allocation requires the same party and direction. A payment cannot exceed the invoice's open balance across affected dates. A full reversal keeps the original number and journal. Reverse allocations and remove bank matches before reversing their documents. Each SKU's stock movements are chronological. Reverse later dependent stock movements before correcting an earlier receipt or production run.

Opening journals use balance sheet accounts. Manual journals cannot directly adjust receivable, payable, tax, stock or cost-of-goods-sold controls. User-defined chart accounts enable accrual, loan, equipment and depreciation journals. Assets equal liabilities plus equity including cumulative earnings. Period profit uses the requested reporting window. Close-through dates are inclusive and forward only.

Bank matches require identical signed amounts between one statement line and one active bank journal. Matching has no posting effect. Company identity, actor, immutable source events, allocations and reversal links support tracing totals. Full returns of unpaid invoices issue a credit or debit note and undo the underlying postings. Partial or paid returns, statutory note validation, multi-currency revaluation, tax filing and detailed financial-year closing remain separate release items.

